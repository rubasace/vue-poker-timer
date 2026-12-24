/* Carries what a person saved in today's app (src/stores/customizationStore.js) over to this system. It only reads.
 *
 * The current store writes all fourteen colours to localStorage the first time it runs, changed or not. So a saved
 * colour that equals its old default was never chosen, and the theme's own is used; any other one was, and is kept. */
import { overridable } from './overrides.js'
import { toHex } from './color.js'

const PREFIX = 'vue-poker-timer-'
const kebab = text => text.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()

export const legacyColors = {
  series: '#d46f00', tournament: '#0b5404', level: '#d46f00', clockNumber: '#ffffff', clockSeparator: '#ffffff',
  blindsTitle: '#d46f00', blindsValue: '#ffffff', infoTitle: '#d46f00', infoValue: '#ffffff', nextLevel: '#ffffff',
  pausedBox: '#0b5404', decorationLines: '#0b5404', controls: '#bd34fe', hover: '#0b5404'
}
export const legacyBackground = {
  type: 'gradient',
  color: '#101010',
  gradient: 'radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(25,25,25,1) 50%, rgba(0,0,0,1) 100%)',
  customCSS: 'background: rgb(0,0,0);\n' +
    'background: radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(25,25,25,1) 50%, rgba(0,0,0,1) 100%);'
}

/** @param {{colors?: Record<string, string>, background?: object}} saved as the old store names them
 *  @returns {{overrides: Record<string, string>, background: object | null}} for applyTheme */
export function fromLegacy({ colors = {}, background } = {}) {
  const overrides = {}
  for (const { key, legacy } of overridable) {
    const color = legacy && toHex(colors[legacy])
    if (color && color !== legacyColors[legacy]) overrides[key] = color
  }
  return { overrides, background: fromLegacyBackground(background) }
}

function fromLegacyBackground(saved) {
  const field = { solid: 'color', gradient: 'gradient', custom: 'customCSS' }[saved?.type]
  const value = field && saved[field]
  if (!value || (saved.type === 'gradient' && value === legacyBackground.gradient)
    || (saved.type === 'custom' && value === legacyBackground.customCSS)) return null
  return { type: saved.type, value: saved.type === 'solid' ? toHex(value) ?? value : value }
}

/** The customisation saved by the app in this browser. `storage` is a localStorage. */
export function readLegacyStorage(storage) {
  const colors = {}
  for (const name of Object.keys(legacyColors)) {
    const saved = storage.getItem(`${PREFIX}${kebab(name)}-color`)
    if (saved) colors[name] = saved
  }
  let background
  try {
    background = JSON.parse(storage.getItem(`${PREFIX}background-setting`)) ?? undefined
  } catch { /* unreadable: the theme's own */ }
  return fromLegacy({ colors, background })
}

/** The customisation in a file exported by the app (its `theme` part). Files exported today carry the background but not
 *  the colours: `paletteColors` is not part of the store's $state. They are read when present. */
export function readLegacyExport(file) {
  const theme = file?.theme ?? {}
  return fromLegacy({ colors: theme.paletteColors, background: theme.backgroundSetting })
}
