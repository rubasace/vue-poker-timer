/* The look of this page: the design system's themes and overrides, saved under a name of its own. */
import { computed, nextTick, ref, watch } from 'vue'
import { hardToRead, overridable, readLegacyStorage, useTheme } from '@/design-system'
import { toHex } from '@/design-system/theme/color.js'
import { readLook } from '@/design-system/catalogue/readLook.js'
import { useStored } from './stored.js'
import { realStorage } from './tournament.js'

const plain = { theme: 'hundred', overrides: {}, background: null }
const saved = useStored('poker-clock-concept-look', plain, found => ({ ...plain, ...readLook(found) }))
export const look = useTheme(JSON.parse(JSON.stringify(saved.value)))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
watch(look, value => same(value, saved.value) || (saved.value = JSON.parse(JSON.stringify(value))), { deep: true })
watch(saved, value => same(value, look) || Object.assign(look, JSON.parse(JSON.stringify(value))))

export const changed = computed(() => Object.keys(look.overrides).length > 0 || Boolean(look.background))
export const hard = ref({ items: [], unsure: false })
/** The theme's own colours, for the fields nobody changed. */
export const own = ref({})
watch(look, async value => {
  await nextTick()
  hard.value = hardToRead(document.documentElement, value)
}, { deep: true, immediate: true })
watch(() => look.theme, async () => {
  await nextTick()
  const holder = document.createElement('div')
  const probe = document.createElement('i')
  holder.dataset.pkTheme = look.theme
  holder.append(probe)
  document.body.append(holder)
  own.value = Object.fromEntries([...overridable, { key: 'canvas', token: '--pk-canvas' }].map(({ key, token }) => {
    probe.style.color = `var(${token})`
    return [key, toHex(getComputedStyle(probe).color)]
  }))
  holder.remove()
}, { immediate: true })

export function setColour(key, colour) {
  if (colour) look.overrides[key] = colour
  else delete look.overrides[key]
}
/** The colours chosen in today's clock, in this browser; nothing if nobody chose any. */
export const legacy = readLegacyStorage(realStorage)
export const hasLegacy = Object.keys(legacy.overrides).length > 0 || Boolean(legacy.background)
export function setLook({ overrides = {}, background = null } = {}) {
  look.overrides = { ...overrides }
  look.background = background
}
