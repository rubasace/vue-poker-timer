/* What the sections work out from the tournament. Pure: no stores, no DOM. */
import { readNumber } from '@/design-system/components/number.js'

/** Seconds from now to the end of the level the players call `number`, breaks on the way included, and with `withBreak` the one right after it
 *  too. Null if that is over or does not exist. */
export function secondsToEndOf(number, { levels, index, seconds }, withBreak = false) {
  let played = 0
  let at = levels.findIndex(level => !level.break && ++played === number)
  if (withBreak && at >= 0 && levels[at + 1]?.break) at++
  if (at < index || at < 0) return null
  return seconds + levels.slice(index + 1, at + 1).reduce((sum, level) => sum + level.minutes * 60, 0)
}

const PLACE = /^(\d+)(st|nd|rd|th|º|ª)?(?:\s*[-–]\s*(\d+)(?:st|nd|rd|th|º|ª)?)?(\s*[:)=]\s*|\.\s+|\s+)(?=\D?\s*\d)/i
const AMOUNT = /^(?:\p{Sc}|[a-z]{3}\s)?\s*(\d{1,3}(?:[\s'’]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d+)*)\s*(?:\p{Sc}|[a-z]{3}|kr|zł)?$/iu

/** Prizes as people write them, one a line, first place first: '640', '€1.250', '12,50 €', '1st 500', or '4-6: 90' for several places. Numbers are
 *  read as in every field of the design system.
 *  @returns {{amounts: number[], wrong: string[]}} the prize of each place, and the lines that could not be read */
export function readPrizes(text) {
  const amounts = []
  const wrong = []
  for (const line of String(text ?? '').split('\n').map(line => line.trim()).filter(Boolean)) {
    let [start, from, nth, to, sign] = line.match(PLACE) ?? []
    // '1 500' is fifteen hundred: only a space is not enough to call the 1 a place.
    if (start && !nth && !to && !sign.trim()) start = from = undefined
    const [, amount] = line.slice(start?.length ?? 0).match(AMOUNT) ?? []
    const prize = amount && readNumber(amount.replace(/[\s'’]/g, ''))
    const last = Number(to ?? from ?? amounts.length + 1)
    if (!prize || (from && Number(from) !== amounts.length + 1) || last < amounts.length + 1 || last > 1000) wrong.push(line)
    else while (amounts.length < last) amounts.push(prize)
  }
  return { amounts, wrong }
}

/** The prizes still to be won, best first and equal ones together. `next` is the one the next player out gets, once everyone is in the money.
 *  Over `max` lines the first ones and the last stay, and `skipped` marks the jump. */
export function prizeRows(amounts, remaining, max = Infinity) {
  const inMoney = remaining > 0 && remaining <= amounts.length
  const left = inMoney ? amounts.slice(0, remaining) : amounts
  const rows = []
  left.forEach((amount, i) => {
    const last = rows.at(-1)
    if (last?.amount === amount) last.to = i + 1
    else rows.push({ from: i + 1, to: i + 1, amount })
  })
  if (inMoney) rows.at(-1).next = true
  return rows.length > max ? [...rows.slice(0, max - 1), { ...rows.at(-1), skipped: true }] : rows
}

export const ordinal = n => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`
export const places = ({ from, to }) => from === to ? ordinal(from) : `${from}–${ordinal(to)}`

/** What follows in the structure, breaks included, with the number the players know each level by. */
export function ahead(levels, index, count) {
  let number = levels.slice(0, index + 1).filter(level => !level.break).length
  return levels.slice(index + 1, index + 1 + count).map(level => ({ ...level, number: level.break ? null : ++number }))
}
