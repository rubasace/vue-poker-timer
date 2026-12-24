/* The layout: a list of sections with a type, a slot and options, in order, and three choices about the core. Pure functions over that plain
 * object; useLayout keeps it. */
import { slots, types } from './sections.js'

export const presets = [
  { id: 'home', name: 'Home game', sections: { left: ['players', 'average'], right: ['nextBreak', 'prizePool'], bottom: [] } },
  { id: 'club', name: 'Club with prizes', sections: { left: ['players', 'average', 'nextBreak'], right: ['prizes', 'prizePool'], bottom: ['registration', 'text'] } },
  { id: 'main', name: 'Main event', sections: { left: ['players', 'average', 'returns', 'buyIn'], right: ['nextBreak', 'registration', ['structure', { count: 4 }]], bottom: ['prizePool', 'totalChips', 'time'] } },
  { id: 'final', name: 'Final table', sections: { left: ['players', 'average', 'nextBreak'], right: [['prizes', { max: 9 }]], bottom: [] } },
  { id: 'minimal', name: 'Minimal', sections: { left: [], right: [], bottom: [] } }
]
export const defaultCore = { title: true, hours: false, short: true }

let last = 0
const newId = () => `${Date.now().toString(36)}-${last++}`
const typedKeys = type => (types[type].fields ?? []).filter(field => field.typed).map(field => field.key)
const pick = (object, keys) => Object.fromEntries(keys.filter(key => object?.[key] !== undefined && object?.[key] !== null).map(key => [key, object[key]]))

/** What somebody typed in each kind of section, so a change of layout does not lose it. */
export const typedIn = layout => layout.sections.reduce((all, { type, options }) => {
  const typed = pick(options, typedKeys(type))
  return Object.keys(typed).length ? { ...all, [type]: typed } : all
}, { ...layout.typed })

export const newSection = (type, slot, options = {}) => ({ id: newId(), type, slot, options: { ...types[type].defaults, ...options } })

export function fromPreset(id, { typed = {}, core = {} } = {}) {
  const preset = presets.find(preset => preset.id === id) ?? presets[0]
  const sections = Object.entries(preset.sections).flatMap(([slot, list]) => list.map(entry => {
    const [type, options] = [entry].flat()
    return newSection(type, slot, { ...options, ...typed[type] })
  }))
  return { preset: preset.id, sections, core: { ...defaultCore, ...core }, typed }
}

/** Whatever is found in storage, made safe to draw: an older version of this page may have written it, or a hand. */
export function clean(saved) {
  if (!Array.isArray(saved?.sections)) return null
  const seen = new Set()
  const sections = saved.sections.filter(section => section && types[section.type] && slots[section.slot]).map(({ id, type, slot, options }) => {
    const own = typeof id === 'string' && !seen.has(id) ? id : newId()
    seen.add(own)
    const defaults = types[type].defaults ?? {}
    const kept = Object.fromEntries(Object.entries(defaults).map(([key, value]) => {
      const found = options?.[key]
      return [key, typeof found !== typeof (value ?? 0) ? value : found]
    }))
    return { id: own, type, slot, options: kept }
  })
  return { preset: saved.preset ?? null, sections, core: { ...defaultCore, ...saved.core }, typed: saved.typed ?? {} }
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
