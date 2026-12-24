import { reactive } from 'vue'

/** What is on screen, for PkToaster. */
export const toasts = reactive([])
let next = 0

/** `toast({ title, description?, tone?: 'positive' | 'warning' | 'danger', action?: { label, run }, duration? })`.
 *  Give what can be undone an `action`: the director is quick, and so are the mistakes. */
export function useToast() {
  return options => {
    toasts.push({ id: ++next, open: true, duration: options.action ? 9000 : 5000, ...options })
    // Three are enough to read. One with an action stays its time, however many come after: its Undo may be the one wanted.
    const spare = toasts.length > 3 ? toasts.findIndex(toast => !toast.action) : -1
    if (spare >= 0) toasts.splice(spare, 1)
  }
}
