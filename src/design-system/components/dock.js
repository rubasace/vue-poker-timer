import { computed, onScopeDispose, shallowReactive, shallowRef, watch } from 'vue'

/* A dialog keeps the focus and hides the rest of the page from a screen reader, notices included: an Undo out there could not be
 * reached. So while one is open the notices are drawn inside it, in the last one opened. */
const docks = shallowReactive([])

/** Where PkToaster draws: an element inside the dialog on top, or null for the page. */
export const topDock = computed(() => docks.at(-1) ?? null)

/** For whatever takes the focus for itself: put the returned ref on an empty element inside it. */
export function useDock(open) {
  const el = shallowRef(null)
  let here = null
  const leave = () => {
    const i = docks.indexOf(here)
    if (i >= 0) docks.splice(i, 1)
    here = null
  }
  watch([el, open], () => {
    leave()
    if (el.value && open.value) docks.push(here = el.value)
  }, { flush: 'sync' })
  onScopeDispose(leave)
  return el
}
