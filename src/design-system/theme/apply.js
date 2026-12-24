/* Puts a theme, and what a person changed over it, on an element (usually <html>). */
import { defaultTheme, isTheme } from './themes.js'
import { overridable } from './overrides.js'
import { contrast, readableOn, toHex } from './color.js'
import { groundsOf, seen } from './grounds.js'

const CUSTOM_ID = 'pk-custom-background'

/** @param {HTMLElement} el
 *  @param {{theme?: string, overrides?: Record<string, string>, background?: {type: 'solid'|'gradient'|'custom', value: string} | null}} look */
export function applyTheme(el, { theme = defaultTheme, overrides = {}, background = null } = {}) {
  el.dataset.pkTheme = isTheme(theme) ? theme : defaultTheme
  for (const { key, token, on } of overridable) {
    const color = toHex(overrides[key])
    setToken(el, token, color)
    if (on) setToken(el, on, color && readableOn(color))
  }
  applyBackground(el, background)
}

const setToken = (el, token, value) => value ? el.style.setProperty(token, value) : el.style.removeProperty(token)

/* The background paints the stage alone, on a layer behind what is read: a panel or a dialog keeps the theme's surface. */
function applyBackground(el, background) {
  const { type, value } = background ?? {}
  const paint = (type === 'solid' || type === 'gradient') && CSS.supports('background', value) ? value : null
  setToken(el, '--pk-stage-bg', paint)
  document.getElementById(CUSTOM_ID)?.remove()
  delete el.dataset.pkBackground
  if (type !== 'custom' || !value) return
  el.dataset.pkBackground = 'custom'
  const sheet = Object.assign(document.createElement('style'), { id: CUSTOM_ID })
  // Themed parts inside this element (a swatch, a preview) keep their own background.
  sheet.textContent = '[data-pk-background="custom"] .pk-stage-ground:not([data-pk-theme] [data-pk-theme] *) {}'
  document.head.append(sheet)
  // Declarations only: through cssText a stray brace in a shared file cannot open a rule of its own.
  sheet.sheet.cssRules[0].style.cssText = value
}

/** What will be hard to read with this look on: `{ items: [{ key, label, ratio, min, on: 'stage' | 'panels' }], unsure }`. The background counts
 *  at its worst colour, as the browser paints it. `unsure` when there is an image in it: nobody can tell without looking, so what is on
 *  the stage is left out rather than guessed. */
export function hardToRead(el, { overrides = {}, background = null } = {}) {
  if (!background && !Object.keys(overrides).length) return { items: [], unsure: false }
  const styles = getComputedStyle(el)
  const token = name => seen(styles.getPropertyValue(name))
  const { colors, unsure } = groundsOf(background, token('--pk-canvas'))
  const panels = ['--pk-surface', '--pk-surface-raised', '--pk-surface-sunken'].map(token)
  const worst = (name, grounds) => Math.min(...grounds.map(ground => contrast(token(name), ground)))
  const items = overridable.flatMap(({ key, token: name, label, min, panel }) => [
    !unsure && min && { key, label, ratio: worst(name, colors), min, on: 'stage' },
    panel && overrides[key] && { key, label, ratio: worst(name, panels), min: panel, on: 'panels' }
  ]).filter(item => item && item.ratio < item.min)
  return { items, unsure }
}
