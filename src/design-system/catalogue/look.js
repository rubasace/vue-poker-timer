/* The look the catalogue wears. Saved under a name of its own: the app lives on the same origin, and its settings are only ever read. */
import { computed, nextTick, ref, watch } from 'vue'
import { hardToRead, overridable, useTheme, useToast } from '@/design-system'
import { toHex } from '../theme/color.js'
import { readLook } from './readLook.js'

const KEY = 'poker-clock-design-system-look'
/* The settings shown in a phone are a page of their own, inside this one: they wear what this one wears, and what they change is theirs. */
const guest = new URLSearchParams(location.search).has('settings')
function saved() {
  try {
    return readLook(JSON.parse(localStorage.getItem(KEY)))
  } catch {
    return {}
  }
}
export const look = useTheme(saved())
export const hard = ref({ items: [], unsure: false })
export const changes = computed(() => Object.keys(look.overrides).length + (look.background ? 1 : 0))
if (guest) window.addEventListener('storage', ({ key }) => key === KEY && Object.assign(look, saved()))

watch(look, async value => {
  if (!guest) localStorage.setItem(KEY, JSON.stringify(value))
  await nextTick()
  hard.value = hardToRead(document.documentElement, value)
}, { deep: true, immediate: true })

/** What a theme alone shows, by role, for the fields nobody changed: read off an element that wears it bare. */
export function ownColors(theme) {
  const holder = document.createElement('div')
  const probe = document.createElement('i')
  holder.dataset.pkTheme = theme
  holder.append(probe)
  document.body.append(holder)
  const colors = Object.fromEntries(overridable.map(({ key, token }) => {
    probe.style.color = `var(${token})`
    return [key, toHex(getComputedStyle(probe).color)]
  }))
  holder.remove()
  return colors
}
export const own = computed(() => ownColors(look.theme))

const toast = useToast()
let withdraw = () => {}
// An Undo goes back to a whole look, so it would take with it whatever was picked since: the next change is the end of it.
watch(look, () => withdraw(), { deep: true, flush: 'sync' })
/** Wears another look, whole or in part, and offers to go back until the look changes again: it may be an hour of somebody's work. */
export function wear(next, notice) {
  const before = { theme: look.theme, overrides: { ...look.overrides }, background: look.background }
  Object.assign(look, next)
  withdraw = toast({ ...notice, action: { label: 'Undo', run: () => Object.assign(look, before) } })
}
export const clearLook = () => wear({ overrides: {}, background: null }, { title: 'Back to the theme’s colours' })
