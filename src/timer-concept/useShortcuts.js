/* The clock's own shortcuts (space, arrows), kept away from whatever has the focus: a space on a button presses that button and nothing
 * else, and arrows in a list or a field stay there. The composable of the app does not look at the focus, since today's screen has none. */
import { onBeforeUnmount } from 'vue'
import { useKeyboardShortcuts } from '@/composables/useKeyboardShortcuts.js'

const TYPING = 'input, textarea, select, [role="radio"], [role="tab"], [role="combobox"], [role="listbox"], [role="option"], [role="spinbutton"], [data-handle], [data-keys-off] *'
export function useShortcuts() {
  let blocked = false
  const look = event => {
    const { target, key } = event
    const on = selector => target instanceof Element && target.matches(selector)
    blocked = event.ctrlKey || event.metaKey || event.altKey || on(TYPING) || (key === ' ' && (event.repeat || on('button, a, [role="button"], summary')))
  }
  // Capture: it runs before the shortcut's own listener, wherever the key goes.
  window.addEventListener('keydown', look, true)
  onBeforeUnmount(() => window.removeEventListener('keydown', look, true))
  useKeyboardShortcuts({ paused: { get value() { return blocked } } })
  return () => blocked
}
