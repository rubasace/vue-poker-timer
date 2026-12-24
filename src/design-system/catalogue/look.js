/* The look the catalogue wears. Saved under a name of its own: the app lives on the same origin, and its settings are only ever read. */
import { computed, nextTick, ref, watch } from 'vue'
import { hardToRead, overridable, useTheme } from '@/design-system'
import { toHex } from '../theme/color.js'

const KEY = 'poker-clock-design-system-look'
function saved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}
export const look = useTheme(saved())
export const hard = ref({ items: [], unsure: false })
/** What the theme alone would show, for the fields nobody changed: read off an element that wears it bare. */
export const own = ref({})
export const changes = computed(() => Object.keys(look.overrides).length + (look.background ? 1 : 0))

watch(look, async value => {
  localStorage.setItem(KEY, JSON.stringify(value))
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
  own.value = Object.fromEntries(overridable.map(({ key, token }) => {
    probe.style.color = `var(${token})`
    return [key, toHex(getComputedStyle(probe).color)]
  }))
  holder.remove()
}, { immediate: true })

export function setLook({ overrides = {}, background = null }) {
  look.overrides = { ...overrides }
  look.background = background
}
export const clearLook = () => setLook({})
