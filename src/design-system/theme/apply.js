/* Puts a theme, and what a person changed over it, on an element (usually <html>). */
import { defaultTheme, isTheme } from './themes.js'
import { overridable } from './overrides.js'
import { colorsIn, contrast, parseColor, readableOn, toHex } from './color.js'

const CUSTOM_ID = 'pt-custom-background'

/** @param {HTMLElement} el
 *  @param {{theme?: string, overrides?: Record<string, string>, background?: {type: 'solid'|'gradient'|'custom', value: string} | null}} look */
export function applyTheme(el, { theme = defaultTheme, overrides = {}, background = null } = {}) {
  el.dataset.ptTheme = isTheme(theme) ? theme : defaultTheme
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
  setToken(el, '--pt-stage-bg', paint)
  document.getElementById(CUSTOM_ID)?.remove()
  delete el.dataset.ptBackground
  if (type !== 'custom' || !value) return
  el.dataset.ptBackground = 'custom'
  const sheet = Object.assign(document.createElement('style'), { id: CUSTOM_ID })
  // Themed parts inside this element (a swatch, a preview) keep their own background.
  sheet.textContent = '[data-pt-background="custom"] .pt-stage-ground:not([data-pt-theme] [data-pt-theme] *) {}'
  document.head.append(sheet)
  // Declarations only: through cssText a stray brace in a shared file cannot open a rule of its own.
  sheet.sheet.cssRules[0].style.cssText = value
}

/** Which overrides are hard to read, with the contrast they have. A gradient counts at its worst stop, and custom CSS by
 *  whatever colours are written in it. */
export function hardToRead(el, { overrides = {}, background = null } = {}) {
  const styles = getComputedStyle(el)
  const token = name => styles.getPropertyValue(name).trim()
  const written = background ? background.type === 'solid' ? [background.value] : colorsIn(background.value) : []
  const grounds = written.filter(parseColor).length ? written : [token('--pt-canvas')]
  return overridable.flatMap(({ key, token: name, label, min }) => {
    if (!background && !overrides[key]) return []
    const ratio = Math.min(...grounds.map(ground => contrast(token(name), ground) ?? 21))
    return ratio < min ? [{ key, label, ratio, min }] : []
  })
}
