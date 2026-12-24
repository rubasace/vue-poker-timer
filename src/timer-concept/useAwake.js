/* The buttons are there while somebody is: a moved mouse or a tap brings them, and the pointer goes with them after five still seconds, as today. Unlike
 * useIdleMouse, pressing without moving counts too, or they would leave in the middle of three knock-outs. */
import { onBeforeUnmount, ref, watch } from 'vue'
import { refDebounced } from '@vueuse/core'

export function useAwake(wait = 5000) {
  const awake = ref(true)
  let timer
  const stir = () => {
    awake.value = true
    clearTimeout(timer)
    timer = setTimeout(() => awake.value = false, wait)
  }
  for (const name of ['pointermove', 'pointerdown']) window.addEventListener(name, stir, { passive: true })
  watch(awake, value => document.documentElement.style.cursor = value ? '' : 'none')
  onBeforeUnmount(() => {
    clearTimeout(timer)
    for (const name of ['pointermove', 'pointerdown']) window.removeEventListener(name, stir)
  })
  stir()
  // The tap that brings the buttons must not press the one that appears under it.
  return { awake, settled: refDebounced(awake, 300) }
}
