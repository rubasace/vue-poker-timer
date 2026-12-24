/* Which colours a background really paints. The browser reads the CSS, whatever way its colours are written (white, hsl(), oklch(), var()):
 * this only looks at the result. */
import { blend, contrast, parseColor } from './color.js'

let pixel
/** Any colour the browser knows, as it comes out on screen: 'rgba(r, g, b, a)'. */
export function seen(color) {
  pixel ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = '#000'
  pixel.fillStyle = String(color).trim()
  pixel.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
  return `rgba(${r}, ${g}, ${b}, ${a / 255})`
}

/** The colours text can stand on, over an opaque `canvas`. Every layer is laid on what is under it, so a line at 3% opacity counts as
 *  the faint thing it is. A gradient counts along its way too: grey on black to white is lost in the middle, not at the ends. */
export function groundsOf(background, canvas) {
  const { color, layers } = painted(background)
  let colors = [blend(seen(color), canvas)]
  let unsure = false
  for (const { image, everywhere } of layers.reverse()) {   // the first one written is the one on top
    if (image === 'none') continue
    const { stops, mixes } = /gradient\(/.test(image) ? shades(image) : { stops: [] }
    if (!stops.length) {
      unsure = true
      continue
    }
    const paints = [...stops, ...mixes].map(seen)
    const over = paints.flatMap(paint => colors.map(under => blend(paint, under)))
    if (everywhere && paints.every(paint => parseColor(paint)[3] === 1)) unsure = false   // whatever is under it is not seen
    colors = distinct(everywhere ? over : [...colors, ...over])
  }
  return { colors, unsure }
}

const COLOR = /^((?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|#[0-9a-f]{3,8}\b)\s*(.*)$/i
/** The colours a computed gradient names, and some of those between each two neighbours. Where one ends right as the next begins there
 *  is nothing between them. */
export function shades(gradient) {
  const parts = split(gradient.slice(gradient.indexOf('(') + 1, gradient.lastIndexOf(')')))
  const stops = parts.map(part => part.match(COLOR)).filter(Boolean).map(([, color, at]) => ({ color, at: at.split(/\s+/) }))
  const space = parts[0].match(/\bin ([\w-]+(?: \w+ hue)?)/)?.[1] ?? (stops.every(({ color }) => /^(rgb|hsl|hwb|#)/i.test(color)) ? 'srgb' : 'oklab')
  const mixes = stops.slice(1).flatMap(({ color, at }, i) => {
    const before = stops[i]
    const edge = at[0] && parseFloat(at[0]) <= parseFloat(before.at.at(-1)) && at[0].replace(/[\d.-]/g, '') === before.at.at(-1).replace(/[\d.-]/g, '')
    return edge || color === before.color ? [] : [1, 2, 3, 4, 5, 6, 7].map(n => `color-mix(in ${space}, ${before.color}, ${color} ${n * 12.5}%)`)
  })
  return { stops: stops.map(({ color }) => color), mixes }
}

/* Only how light they are counts, so a few hundred stand for any number of them. */
const distinct = colors => [...new Map(colors.map(color => [contrast(color, '#000').toFixed(1), color])).values()]

function painted(background) {
  const { type, value } = background ?? {}
  const probe = document.createElement('div')
  if (type === 'custom') probe.style.cssText = value
  else if (value) probe.style.background = value
  probe.style.setProperty('transition', 'none', 'important')
  probe.style.setProperty('display', 'none', 'important')
  document.body.append(probe)
  const { backgroundColor, backgroundImage, backgroundSize } = getComputedStyle(probe)
  const sizes = split(backgroundSize)
  const found = { color: backgroundColor, layers: split(backgroundImage).map((image, i) => ({ image, everywhere: /^(auto|cover|100% 100%)$/.test(sizes[i % sizes.length]) })) }
  probe.remove()
  return found
}

/* At the commas outside any parentheses. */
function split(list) {
  const layers = ['']
  let depth = 0
  for (const char of list) {
    if (char === ',' && !depth) layers.push('')
    else {
      depth += char === '(' ? 1 : char === ')' ? -1 : 0
      layers[layers.length - 1] += char
    }
  }
  return layers.map(layer => layer.trim())
}
