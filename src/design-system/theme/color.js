/* Colour arithmetic with no dependencies and no DOM: the theme engine, the catalogue and the tests share it. */

/** '#abc', 'abc', '#aabbcc', 'rgb(…)', 'rgba(…)' or 'color(srgb …)' to [r, g, b, a], channels 0-255; null when it is none of them. */
export function parseColor(value) {
  const text = String(value ?? '').trim().toLowerCase()
  const hex = text.match(/^#?([0-9a-f]{3,8})$/)?.[1]
  if (hex && [3, 4, 6, 8].includes(hex.length)) {
    const full = hex.length < 6 ? [...hex].map(c => c + c).join('') : hex
    const [r, g, b, a = 255] = full.match(/../g).map(pair => parseInt(pair, 16))
    return [r, g, b, a / 255]
  }
  const parts = text.match(/^(rgba?|color)\((?:srgb )?([^)]+)\)$/)
  if (!parts) return null
  const numbers = parts[2].split(/[\s,/]+/).filter(Boolean).map((part, i) =>
    part.endsWith('%') ? parseFloat(part) / 100 * (i < 3 && parts[1] !== 'color' ? 255 : 1) : parseFloat(part))
  if (numbers.length < 3 || numbers.some(Number.isNaN)) return null
  const [r, g, b, a = 1] = numbers
  return parts[1] === 'color' ? [r * 255, g * 255, b * 255, a] : [r, g, b, a]
}

/** Any colour parseColor reads, as '#rrggbb' (alpha dropped); null when it is not one. The colours saved by the current
 *  app may lack their '#'. */
export function toHex(value) {
  const color = parseColor(value)
  return color && '#' + color.slice(0, 3).map(c => Math.round(c).toString(16).padStart(2, '0')).join('')
}

function luminance([r, g, b]) {
  const [lr, lg, lb] = [r, g, b].map(c => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

/** WCAG 2 contrast of two opaque colours, 1 to 21; null when either cannot be read. */
export function contrast(a, b) {
  const [ca, cb] = [parseColor(a), parseColor(b)]
  if (!ca || !cb) return null
  const [la, lb] = [luminance(ca), luminance(cb)]
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** What to write on a fill: black or white, whichever reads better (one of the two always has 4.5:1). */
export function readableOn(fill) {
  const [dark, light] = ['#000000', '#ffffff']
  return contrast(fill, dark) >= contrast(fill, light) ? dark : light
}

/** What is seen where `over` is painted on `under`, which is opaque. */
export function blend(over, under) {
  const [a, b] = [parseColor(over), parseColor(under)]
  return `rgb(${[0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).join(', ')})`
}
