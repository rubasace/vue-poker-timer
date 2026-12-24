/* Moves a section with a mouse or a finger, in the editor's lists and on the clock itself: any element with data-slot takes sections, and those in
 * it carry data-section. While it moves, `drag` says where it would land; nothing changes until it is dropped. Escape calls it off. */
import { onBeforeUnmount, shallowRef } from 'vue'

const START = 6
export function useDragSections({ drop, press, scroller }) {
  const drag = shallowRef(null)
  let from = null

  function target(x, y, id) {
    const slot = document.elementsFromPoint(x, y).map(el => el.closest?.('[data-slot]')).find(Boolean)
    if (!slot) return { slot: null, before: null }
    const row = 'row' in slot.dataset
    const others = [...slot.querySelectorAll('[data-section]')].filter(el => el.dataset.section !== id)
    const next = others.find(el => {
      const box = el.getBoundingClientRect()
      return row ? y < box.top || (y < box.bottom && x < box.left + box.width / 2) : y < box.top + box.height / 2
    })
    return { slot: slot.dataset.slot, before: next?.dataset.section ?? null }
  }
  function move(event) {
    if (event.pointerId !== from.pointer) return
    const { clientX: x, clientY: y } = event
    if (!drag.value && Math.hypot(x - from.x, y - from.y) < START) return
    drag.value = { id: from.id, x, y, ...target(x, y, from.id) }
    const list = scroller.value?.getBoundingClientRect()
    if (list && x > list.left && x < list.right && y > list.top && y < list.bottom) {
      if (y < list.top + 48) scroller.value.scrollBy(0, -10)
      if (y > list.bottom - 48) scroller.value.scrollBy(0, 10)
    }
  }
  function end(event) {
    if (event.type === 'keydown' ? event.key !== 'Escape' : event.pointerId !== from.pointer) return
    if (event.type === 'keydown') event.stopPropagation()
    const { value } = drag
    const { id } = from
    stop()
    if (event.type !== 'pointerup') return
    if (!value) press(id)
    else if (value.slot) drop(id, value.slot, value.before)
  }
  function stop() {
    from = drag.value = null
    window.removeEventListener('pointermove', move)
    for (const name of ['pointerup', 'pointercancel']) window.removeEventListener(name, end)
    window.removeEventListener('keydown', end, true)
  }
  function grab(event, id) {
    if (event.button || from) return
    from = { id, x: event.clientX, y: event.clientY, pointer: event.pointerId }
    window.addEventListener('pointermove', move)
    for (const name of ['pointerup', 'pointercancel']) window.addEventListener(name, end)
    window.addEventListener('keydown', end, true)
  }
  onBeforeUnmount(stop)
  return { drag, grab }
}
