/* How the clock writes things. Pure functions: no stores, no DOM. */

/** Whole seconds to { hours, minutes, seconds }. */
export function clockParts(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0))
  return { hours: Math.floor(total / 3600), minutes: Math.floor(total / 60) % 60, seconds: total % 60 }
}

/** 1066 to '17:46'; 4268 to '1:11:08', or to '71:08' without `hours`, the way many card rooms write it. */
export function formatClock(seconds, { hours: withHours = true } = {}) {
  const parts = clockParts(seconds)
  const hours = withHours ? parts.hours : 0
  const minutes = withHours ? parts.minutes : parts.minutes + parts.hours * 60
  const rest = parts.seconds
  const two = n => String(n).padStart(2, '0')
  return `${hours ? `${hours}:` : ''}${two(minutes)}:${two(rest)}`
}

/** '17 minutes 46 seconds', for who listens. */
export function speakClock(seconds) {
  const parts = clockParts(seconds)
  const words = ['hours', 'minutes', 'seconds'].filter(unit => parts[unit]).map(unit => `${parts[unit]} ${parts[unit] === 1 ? unit.slice(0, -1) : unit}`)
  return words.join(' ') || '0 seconds'
}

/** Chips, grouped the way the reader's language does it: every digit up to `compactFrom`, then 1.5M. In full by default: the screen has room, and nobody has to work it out.
 *  The letters are K and M in every language, as on any poker clock: '50 mil' is twice as long, and a lower-case m is a minute. Only the
 *  decimal sign is the reader's. Short is rounded to one decimal; with `exact`, for blinds, it is only short when nothing is lost: 1.25M, 1,125K. */
export function formatChips(value, { compactFrom = Infinity, exact = false, locale } = {}) {
  if (typeof value === 'string') return value
  const amount = Number(value) || 0
  const write = (number, digits) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits, useGrouping: 'always' }).format(number)
  if (amount >= compactFrom) {
    for (const [unit, letter] of [[1e6, 'M'], [1e3, 'K']]) {
      const short = amount / unit
      // 999,960 is 1M, not 1,000K.
      if (exact ? short >= 1 && Number.isInteger(amount * 100 / unit) : Math.round(short * (unit === 1e6 ? 1000 : 10)) / (unit === 1e6 ? 1000 : 10) >= 1) return write(short, exact ? 2 : 1) + letter
    }
  }
  return write(amount, 2)
}

/** 1280 to '€1,280', the way the reader's language writes it. No cents unless there are some. */
export function formatMoney(value, currency, locale) {
  const cents = Number.isInteger(Number(value)) ? 0 : undefined
  return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: cents, maximumFractionDigits: cents, useGrouping: 'always' }).format(value)
}

/** A time of day, '21:45' or '9:45 PM', the way the reader's language writes it. */
export function formatTime(at, locale) {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(at)
}

/** Seconds one chip of the rack is worth in a level planned to last `duration`: the smallest that takes no more than an hour of chips, 60. */
export function chipWorth(duration) {
  return [60, 300, 900].find(worth => duration / worth <= 60) ?? 3600
}

/** 'paused' | 'urgent' | 'break' | 'running'. Paused wins: a stopped clock is the first thing a room must know. */
export function clockState({ seconds, paused, onBreak, urgentAt = 60 }) {
  return paused ? 'paused' : seconds <= urgentAt ? 'urgent' : onBreak ? 'break' : 'running'
}

/** The most seconds the level has had left while on screen, for whoever does not say how many were `added`: past the plan, they need
 *  chips too. It starts again when the level does, and time taken back takes its chips with it. */
export function mostLeft(most, now, before) {
  const step = now.seconds - before.seconds
  // Ten minutes more at once is not time added: it is another level.
  if (now.seconds === now.duration || now.duration !== before.duration || now.added !== before.added || before.seconds <= 0 || step > 600) return now.seconds
  // Half a minute less at once is not the clock running.
  return Math.max(step <= -30 ? most + step : most, now.seconds)
}
