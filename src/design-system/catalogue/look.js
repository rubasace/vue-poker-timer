/* The look the catalogue wears. Saved under a name of its own: the app lives on the same origin, and its settings are only ever read. */
import { computed, nextTick, ref, watch } from 'vue'
import { hardToRead, useTheme } from '@/design-system'

const KEY = 'poker-clock-design-system-look'
function saved() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}
export const look = useTheme(saved())
export const hard = ref([])
export const changes = computed(() => Object.keys(look.overrides).length + (look.background ? 1 : 0))

watch(look, async value => {
  localStorage.setItem(KEY, JSON.stringify(value))
  await nextTick()
  hard.value = hardToRead(document.documentElement, value)
}, { deep: true, immediate: true })

export function setLook({ overrides = {}, background = null }) {
  look.overrides = { ...overrides }
  look.background = background
}
export const clearLook = () => setLook({})
