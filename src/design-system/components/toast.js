import { reactive } from 'vue'

/** Every notice still alive, oldest first, for PkToaster. */
export const toasts = reactive([])
const ROOM = 3
let next = 0

/** Which of them are drawn: the newest always, then what went wrong, then the most recent. The rest wait folded behind a count, and their
 *  time does not run: each gets its turn as room is made. */
export function onTop(list, room = ROOM) {
  const rest = list.slice(0, -1).reverse()
  const chosen = [...list.slice(-1), ...rest.filter(toast => toast.tone === 'danger'), ...rest.filter(toast => toast.tone !== 'danger')].slice(0, room)
  return list.filter(toast => chosen.includes(toast))
}

/** Adds one. When there are too many, the oldest that only informs goes: never the new one, an error, or one that offers something. */
export function push(list, toast) {
  list.push(toast)
  const spare = list.length > ROOM ? list.slice(0, -1).findIndex(({ action, tone }) => !action && tone !== 'danger') : -1
  if (spare >= 0) list.splice(spare, 1)
}

export function dismiss(id) {
  const toast = toasts.find(toast => toast.id === id)
  if (!toast) return
  toast.open = false
  setTimeout(() => {   // the time it takes to leave
    const i = toasts.indexOf(toast)
    if (i >= 0) toasts.splice(i, 1)
  }, 200)
}

/** `toast({ title, description?, tone?: 'positive' | 'warning' | 'danger', action?: { label, run }, duration? })`.
 *  Give what can be undone an `action`: the director is quick, and so are the mistakes. It returns a function that takes the notice away,
 *  for when its action no longer makes sense. */
export function useToast() {
  return options => {
    const id = ++next
    push(toasts, { id, open: true, duration: options.action ? 9000 : 5000, ...options })
    return () => dismiss(id)
  }
}
