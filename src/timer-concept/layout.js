/* The layout: a list of sections with a type, a slot and options, in order, and three choices about the core. Pure functions over that plain
 * object; useLayout keeps it. */
import { isWaiting, slots, types } from './sections.js'

export const presets = [
  { id: 'home', name: 'Home game', sections: { left: ['players', 'average'], right: ['nextBreak', 'prizePool'], bottom: [] } },
  { id: 'club', name: 'Club with prizes', sections: { left: ['players', 'average', 'nextBreak'], right: ['prizes', 'prizePool'], bottom: ['registration', 'text'] } },
  { id: 'main', name: 'Main event', sections: { left: ['players', 'average', 'returns'], right: ['nextBreak', 'registration', 'prizePool'], bottom: ['time'] } },
  { id: 'final', name: 'Final table', sections: { left: ['players', 'average', 'nextBreak'], right: [['prizes', { max: 9 }]], bottom: [] } },
  { id: 'minimal', name: 'Minimal', sections: { left: [], right: [], bottom: [] } }
]
export const defaultCore = { title: true, hours: false, short: true }

let last = 0
const newId = () => `${Date.now().toString(36)}-${last++}`
const typedKeys = type => (types[type].fields ?? []).filter(field => field.typed).map(field => field.key)
const typedOf = ({ type, options }) => isWaiting({ type, options }) || !typedKeys(type).length ? null : Object.fromEntries(typedKeys(type).map(key => [key, options[key]]))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const join = (all, type, typed) => typed && !all[type]?.some(other => same(other, typed)) ? { ...all, [type]: [...all[type] ?? [], typed] } : all

export const newSection = (type, slot, options = {}) => ({ id: newId(), type, slot, options: { ...types[type].defaults, ...options } })

/** What somebody typed: { prizes: [options], text: [options, options] }. That of the sections on the screen first, then `layout.typed`, which is
 *  what has no section now. */
export const typedIn = layout => Object.entries(layout.typed).reduce(
  (all, [type, list]) => types[type].many || !all[type] ? list.reduce((all, typed) => join(all, type, typed), all) : all,
  layout.sections.reduce((all, section) => join(all, section.type, typedOf(section)), {})
)

/** What has no section any more, or has one again. An own text or figure that is removed is gone, prizes are not: they take long to type. */
export function leftOver(layout, sections) {
  const ids = list => new Set(list.map(section => section.id))
  const [before, after] = [ids(layout.sections), ids(sections)]
  const kept = layout.sections.filter(section => !after.has(section.id) && !types[section.type].many)
    .reduce((all, section) => { const typed = typedOf(section); return typed ? { ...all, [section.type]: [typed] } : all }, layout.typed)
  return sections.filter(section => !before.has(section.id)).reduce((all, section) => {
    const typed = typedOf(section)
    return typed && all[section.type] ? { ...all, [section.type]: all[section.type].filter(other => !same(other, typed)) } : all
  }, kept)
}

/** `typed` as typedIn gives it. All the own texts go where the layout has one. */
export function fromPreset(id, { typed = {}, core = {} } = {}) {
  const preset = presets.find(preset => preset.id === id) ?? presets[0]
  const rest = { ...typed }
  const sections = Object.entries(preset.sections).flatMap(([slot, list]) => list.flatMap(entry => {
    const [type, options] = [entry].flat()
    const mine = rest[type]?.length ? rest[type] : [{}]
    const used = types[type].many ? mine : mine.slice(0, 1)
    delete rest[type]
    return used.map(typed => newSection(type, slot, { ...options, ...typed }))
  }))
  return { preset: preset.id, sections, core: { ...defaultCore, ...core }, typed: rest }
}

const isObject = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const readers = {
  number: ({ min, max }, found) => ['number', 'string'].includes(typeof found) && found !== '' && Number.isInteger(+found) && +found >= min && +found <= max ? +found : undefined,
  choice: ({ choices }, found) => typeof found === 'string' && Object.hasOwn(choices, found) ? found : undefined,
  switch: (_, found) => typeof found === 'boolean' ? found : undefined,
  words: ({ max = 4000 }, found) => ['number', 'string'].includes(typeof found) ? String(found).slice(0, max) : undefined
}
const cleanOptions = (type, options) => Object.fromEntries((types[type].fields ?? []).map(field =>
  [field.key, (readers[field.kind] ?? readers.words)(field, isObject(options) ? options[field.key] : undefined) ?? types[type].defaults[field.key]]))

/** Whatever is found in storage, made safe to draw: an older version of this page may have written it, or a hand. */
export function clean(saved) {
  if (!Array.isArray(saved?.sections)) return null
  const seen = new Set()
  const sections = saved.sections.filter(section => isObject(section) && Object.hasOwn(types, section.type) && Object.hasOwn(slots, section.slot)).slice(0, 40).map(({ id, type, slot, options }) => {
    const own = typeof id === 'string' && /^[\w-]+$/.test(id) && !seen.has(id) ? id : newId()
    seen.add(own)
    return { id: own, type, slot, options: cleanOptions(type, options) }
  })
  const typed = {}
  for (const [type, found] of Object.entries(isObject(saved.typed) ? saved.typed : {})) {
    if (!Object.hasOwn(types, type)) continue
    const list = [found].flat().slice(0, 20).map(options => typedOf({ type, options: cleanOptions(type, options) })).filter(Boolean)
    if (list.length) typed[type] = list
  }
  const core = Object.fromEntries(Object.entries(defaultCore).map(([key, value]) => [key, typeof saved.core?.[key] === 'boolean' ? saved.core[key] : value]))
  return { preset: presets.some(({ id }) => id === saved.preset) ? saved.preset : null, sections, core, typed }
}

export const inSlot = (sections, slot) => sections.filter(section => section.slot === slot)

/** Puts a section in a slot, before another one or at the end. */
export function place(sections, id, slot, before = null) {
  const moved = sections.find(section => section.id === id)
  if (!moved || before === id) return sections
  const rest = sections.filter(section => section.id !== id)
  const at = before === null ? rest.length : rest.findIndex(section => section.id === before)
  return [...rest.slice(0, at), { ...moved, slot }, ...rest.slice(at)]
}

/** One step up or down, and into the next slot at the end of one. The same list when there is nowhere to go. */
export function step(sections, id, by) {
  const { slot } = sections.find(section => section.id === id)
  const list = inSlot(sections, slot)
  const to = list.findIndex(section => section.id === id) + by
  if (to >= 0 && to < list.length) return place(sections, id, slot, by < 0 ? list[to].id : list[to + 1]?.id ?? null)
  const names = Object.keys(slots)
  const other = names[names.indexOf(slot) + by]
  if (!other) return sections
  return place(sections, id, other, by > 0 ? inSlot(sections, other)[0]?.id ?? null : null)
}
