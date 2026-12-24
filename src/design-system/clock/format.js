/* How the clock writes things. Pure functions: no stores, no DOM. */

/** Whole seconds to { hours, minutes, seconds }. */
export function clockParts(seconds) {
  const total = Math.max(0, Math.floor(seconds || 0))
  return { hours: Math.floor(total / 3600), minutes: Math.floor(total / 60) % 60, seconds: total % 60 }
}

/** 1066 to '17:46'; 4268 to '1:11:08'. */
export function formatClock(seconds) {
  const { hours, minutes, seconds: rest } = clockParts(seconds)
  const two = n => String(n).padStart(2, '0')
  return `${hours ? `${hours}:` : ''}${two(minutes)}:${two(rest)}`
}

/** '17 minutes 46 seconds', for who listens. */
export function speakClock(seconds) {
  const parts = clockParts(seconds)
  const words = ['hours', 'minutes', 'seconds'].filter(unit => parts[unit]).map(unit => `${parts[unit]} ${parts[unit] === 1 ? unit.slice(0, -1) : unit}`)
  return words.join(' ') || '0 seconds'
}

/** Chips, grouped the way the reader's language does it: every digit up to `compactFrom`, then 1.5M. In full by default: the screen has room, and nobody has to work it out. */
export function formatChips(value, { compactFrom = Infinity, locale } = {}) {
  if (typeof value === 'string') return value
  const amount = Number(value) || 0
  return new Intl.NumberFormat(locale, amount >= compactFrom ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: 2, useGrouping: 'always' }).format(amount)
}

/** 1280 to '€1,280', the way the reader's language writes it. No cents unless there are some. */
export function formatMoney(value, currency, locale) {
  const cents = Number.isInteger(Number(value)) ? 0 : undefined
  return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: cents, maximumFractionDigits: cents, useGrouping: 'always' }).format(value)
}

/** 'paused' | 'urgent' | 'break' | 'running'. Paused wins: a stopped clock is the first thing a room must know. */
export function clockState({ seconds, paused, onBreak, urgentAt = 60 }) {
  return paused ? 'paused' : seconds <= urgentAt ? 'urgent' : onBreak ? 'break' : 'running'
}
