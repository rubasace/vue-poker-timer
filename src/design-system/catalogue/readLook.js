import { toHex } from '../theme/color.js'
import { overridable } from '../theme/overrides.js'
import { isTheme } from '../theme/themes.js'

const object = value => value && typeof value === 'object' && !Array.isArray(value)

/** What there is of a look in what somebody saved or shared: any of `theme`, `overrides` and `background`, and nothing it does not know. A
 *  part that is missing is missing here too, so whoever wears it can keep their own. */
export function readLook(found) {
  const look = {}
  if (!object(found)) return look
  if (isTheme(found.theme)) look.theme = found.theme
  if (object(found.overrides)) look.overrides = Object.fromEntries(overridable.map(({ key }) => [key, toHex(found.overrides[key])]).filter(([, color]) => color))
  const { type, value } = found.background ?? {}
  if (found.background === null) look.background = null
  else if (['solid', 'gradient', 'custom'].includes(type) && typeof value === 'string') look.background = { type, value }
  return look
}
