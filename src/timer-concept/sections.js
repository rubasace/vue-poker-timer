/* The sections: what each is called, what can be set in it, and what it shows. `read(options, game)` gives one of three shapes, which SectionView
 * draws in a column or in the bottom line, or null when there is nothing to say, and then the section is not on the screen:
 *   { label, value, note?, sub?, short? }  a figure; `note` follows it, `sub` goes under it, and with `short` the bottom line leaves it out
 *   { label?, rows: [{ name, value, next?, skipped? }] }   a list
 *   { text }                               words
 *
 * `fields` are the options, as the editor asks for them. One with `typed` holds facts of the tournament that somebody wrote, so it
 * survives a change of layout. `many`: there can be several, each with its own words. */
import { CalendarClock, ChartNoAxesColumn, CircleDollarSign, Clock, Coffee, Coins, Layers, ListOrdered, Repeat, Ticket, Trophy, Type, Users } from '@lucide/vue'
import { formatChips, formatClock, formatMoney, formatTime } from '@/design-system/clock/format.js'
import { ahead, places, prizeRows, readPrizes, secondsToEndOf } from './facts.js'

const money = (amount, game) => formatMoney(amount, game.currency)
const fee = (price, rake, game) => `${money(price, game)}${rake ? ` + ${formatChips(rake)}` : ''}`
const chips = (amount, game) => formatChips(amount, { compactFrom: game.short ? 1e6 : Infinity })
/** From five figures on, blinds in full would have to shrink too much to be read across a room: with `short` they are 12K, and never rounded. */
export const blindsOf = (level, short) => ({ small: level.smallBlind, big: level.bigBlind, ante: level.ante, compactFrom: short && level.bigBlind >= 1e4 ? 1000 : Infinity })
/** A wait beside the clock: from an hour on nobody needs its seconds, and 285:30 has to be worked out. */
const wait = seconds => seconds < 3600 ? { value: formatClock(seconds) } : { value: `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, '0')}`, note: 'h' }
const write = (amount, level, short) => formatChips(amount, { compactFrom: blindsOf(level, short).compactFrom, exact: true })

export const types = {
  players: {
    label: 'Players', icon: Users,
    read: (_, game) => game.entries ? { label: 'Players', value: formatChips(game.remaining), note: `of ${formatChips(game.entries)}` } : null
  },
  average: {
    label: 'Average stack', icon: ChartNoAxesColumn,
    fields: [{ key: 'as', kind: 'choice', label: 'Written in', choices: { both: 'Both', chips: 'Chips', blinds: 'Big blinds' } }], defaults: { as: 'both' },
    read({ as }, game) {
      if (!game.remaining || !game.totalChips) return null
      const average = game.totalChips / game.remaining
      const inBlinds = game.bigBlind ? `${formatChips(Math.round(average / game.bigBlind))} BB` : ''
      if (as === 'blinds' && inBlinds) return { label: 'Average stack', value: inBlinds }
      return { label: 'Average stack', value: chips(Math.round(average), game), sub: as === 'both' ? inBlinds : '' }
    }
  },
  nextBreak: {
    label: 'Next break', icon: Coffee,
    // While one runs, nobody asks for the one after it.
    read: (_, game) => game.breakIn && !game.onBreak ? { label: 'Next break', ...wait(game.breakIn), sub: `for ${game.breakMinutes} min` } : null
  },
  prizePool: {
    label: 'Prize pool', icon: Coins,
    read: (_, game) => game.prizePool.amount ? { label: 'Prize pool', value: money(game.prizePool.amount, game), sub: game.prizePool.guaranteed ? 'guaranteed' : '' } : null
  },
  prizes: {
    label: 'Prizes', icon: Trophy,
    fields: [
      { key: 'places', kind: 'prizes', label: 'Prizes, first place first', typed: true },
      { key: 'max', kind: 'number', label: 'Lines at most', min: 3, max: 9 }
    ], defaults: { places: '', max: 6 },
    missing: 'type the prizes',
    read({ places: text, max }, game) {
      const rows = prizeRows(readPrizes(text).amounts, game.remaining, max)
      return rows.length ? { label: 'Prizes', rows: rows.map(row => ({ name: places(row), value: money(row.amount, game), next: row.next, skipped: row.skipped })) } : null
    }
  },
  registration: {
    label: 'Late registration', icon: Ticket,
    fields: [{ key: 'closesAfter', kind: 'number', label: 'Closes at the end of level', min: 1, max: 99, typed: true }, { key: 'withBreak', kind: 'switch', label: 'And the break after it', typed: true }], defaults: { closesAfter: null, withBreak: false },
    missing: 'type the level it closes at',
    read({ closesAfter, withBreak }, game) {
      if (!closesAfter) return null
      const seconds = secondsToEndOf(closesAfter, game, withBreak)
      if (seconds !== null) return { label: 'Entry closes in', ...wait(seconds), sub: withBreak ? `level ${closesAfter} + break` : `after level ${closesAfter}`, short: true }
      // For one more level, so nobody has to ask; then it is old news.
      return game.number <= closesAfter + 1 ? { label: 'Registration', value: 'Closed' } : null
    }
  },
  returns: {
    label: 'Re-entries and add-ons', icon: Repeat,
    read(_, game) {
      const rows = [
        game.reentryEnabled && { name: 'Re-entries', value: formatChips(game.reentries) },
        game.addonEnabled && { name: 'Add-ons', value: formatChips(game.addons) },
        game.doubleAddonEnabled && { name: 'Double add-ons', value: formatChips(game.doubleAddons) }
      ].filter(Boolean)
      return rows.length && game.entries ? { rows } : null
    }
  },
  totalChips: {
    label: 'Total chips', icon: Layers,
    read: (_, game) => game.totalChips ? { label: 'Chips in play', value: chips(game.totalChips, game) } : null
  },
  buyIn: {
    label: 'Buy-in and starting stack', icon: CircleDollarSign,
    read: (_, game) => ({
      rows: [
        game.entryFee + game.entryRake && { name: 'Buy-in', value: fee(game.entryFee, game.entryRake, game) },
        game.reentryEnabled && (game.reentryFee !== game.entryFee || game.reentryRake !== game.entryRake) && { name: 'Re-entry', value: fee(game.reentryFee, game.reentryRake, game) },
        game.initialStack && { name: 'Stack', value: formatChips(game.initialStack) }
      ].filter(Boolean)
    })
  },
  structure: {
    label: 'Structure ahead', icon: ListOrdered,
    fields: [{ key: 'count', kind: 'number', label: 'Levels to show', min: 2, max: 8 }], defaults: { count: 4 },
    read({ count }, game) {
      const rows = ahead(game.levels, game.index, count).map(level => level.break
        ? { name: 'Break', value: `${level.minutes} min`, quiet: true }
        : { name: String(level.number), value: `${write(level.smallBlind, level, game.short)} / ${write(level.bigBlind, level, game.short)}` })
      return rows.length ? { label: 'Coming up', rows } : null
    }
  },
  time: {
    label: 'Time of day', icon: Clock,
    read: (_, game) => ({ label: 'Time', value: formatTime(game.now) })
  },
  stat: {
    label: 'Your own figure', icon: CalendarClock, many: true,
    fields: [{ key: 'label', kind: 'text', label: 'Name', typed: true, max: 24 }, { key: 'value', kind: 'text', label: 'Figure', typed: true, max: 24 }], defaults: { label: '', value: '' },
    missing: 'type a figure',
    read: ({ label, value }) => value.trim() ? { label: label.trim(), value: value.trim() } : null
  },
  text: {
    label: 'Your own text', icon: Type, many: true,
    fields: [{ key: 'text', kind: 'lines', label: 'Text', typed: true, max: 140 }], defaults: { text: '' },
    missing: 'type the text',
    read: ({ text }) => text.trim() ? { text: text.trim() } : null
  }
}
export const slots = { left: 'Left column', right: 'Right column', bottom: 'Bottom line' }

export function read(section, game) {
  const view = types[section.type].read({ ...types[section.type].defaults, ...section.options }, game)
  return view && (view.text || view.value || view.rows?.length) ? view : null
}
/** Nobody has typed what it needs yet. */
export const isWaiting = ({ type, options }) => Boolean(types[type].missing) && types[type].fields.filter(field => field.typed && field.kind !== 'switch').every(({ key }) => !String(options?.[key] ?? '').trim())
/** What a section shows, in one line of words, for the editor's list. */
export function inWords(view) {
  if (view.text) return view.text
  if (view.rows) return view.rows.map(row => `${row.name} ${row.value}`).join(', ')
  return [view.value, view.note, view.sub].filter(Boolean).join(' ')
}
