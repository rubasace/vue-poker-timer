/* Which colours a background really paints. The browser reads the CSS, whatever way its colours are written (white, hsl(), oklch(), var()):
 * this only looks at the result. */
import { blend } from './color.js'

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
 *  the faint thing it is. */
export function groundsOf(background, canvas) {
  const { color, layers } = painted(background)
  let colors = [blend(seen(color), canvas)]
  let unsure = false
  for (const layer of layers.reverse()) {   // the first one written is the one on top
    if (layer === 'none') continue
    const stops = layer.match(/(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|#[0-9a-f]{3,8}\b/gi) ?? []
    if (!/gradient\(/.test(layer) || !stops.length) unsure = true
    else colors = [...new Set(stops.flatMap(stop => colors.map(under => blend(seen(stop), under))))]
  }
  return { colors, unsure }
}

function painted(background) {
  const { type, value } = background ?? {}
  const probe = document.createElement('div')
  if (type === 'custom') probe.style.cssText = value
  else if (value) probe.style.background = value
  probe.style.setProperty('transition', 'none', 'important')
  probe.style.setProperty('display', 'none', 'important')
  document.body.append(probe)
  const { backgroundColor, backgroundImage } = getComputedStyle(probe)
  const found = { color: backgroundColor, layers: split(backgroundImage) }
  probe.remove()
  return found
}

/* At the commas between layers, not at those inside one. */
function split(images) {
  const layers = ['']
  let depth = 0
  for (const char of images) {
    if (char === ',' && !depth) layers.push('')
    else {
      depth += char === '(' ? 1 : char === ')' ? -1 : 0
      layers[layers.length - 1] += char
    }
  }
  return layers.map(layer => layer.trim())
}
