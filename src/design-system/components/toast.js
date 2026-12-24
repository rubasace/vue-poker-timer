import { reactive } from 'vue'

/** What is on screen, for PtToaster. */
export const toasts = reactive([])
let next = 0

/** `toast({ title, description?, tone?: 'positive' | 'warning' | 'danger', action?: { label, run }, duration? })`.
 *  Give what can be undone an `action`: the director is quick, and so are the mistakes. */
export function useToast() {
  return options => {
    toasts.push({ id: ++next, open: true, duration: options.action ? 9000 : 5000, ...options })
    if (toasts.length > 3) toasts.shift()
  }
}
