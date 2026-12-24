<script setup>
/* What a slot holds, at the biggest size that fits its box. The box never follows its content, so no section can take room from the clock. It
 * is measured and not worked out: text wraps where it wants. When even the smallest size readable from the tables is too big, the last
 * sections stay out, and `out` says which. */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  /** Changes when the shape of the content does. */
  shape: { type: String, required: true },
  /** The smallest size, as a share of the full one. */
  floor: { type: Number, default: .5 }
})
const emit = defineEmits(['out'])
const box = ref(null)
const stack = ref(null)
let observer
let left = ''

function fit() {
  if (!box.value) return
  const room = box.value.clientHeight
  const items = [...stack.value.children]
  const fits = size => {
    stack.value.style.setProperty('--_size', size)
    return stack.value.offsetHeight <= room + 1
  }
  items.forEach(item => item.removeAttribute('data-out'))
  if (!room) return
  for (let i = items.length - 1; !fits(props.floor) && i > 0; i--) items[i].toggleAttribute('data-out', true)
  if (!fits(1)) {
    let [small, big] = [props.floor, 1]
    for (let i = 0; i < 6; i++) {
      const middle = (small + big) / 2
      if (fits(middle)) small = middle
      else big = middle
    }
    fits(small)
  }
  const out = items.filter(item => item.hasAttribute('data-out')).map(item => item.dataset.id)
  if (out.join() !== left) emit('out', out)
  left = out.join()
}
onMounted(() => {
  observer = new ResizeObserver(fit)
  observer.observe(box.value)
  document.fonts?.ready.then(fit)
  document.fonts?.addEventListener('loadingdone', fit)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.fonts?.removeEventListener('loadingdone', fit)
  if (left) emit('out', [])
})
watch(() => props.shape, fit, { flush: 'post' })
</script>
<template><div ref="box" class="stack-box"><div ref="stack" class="stack"><slot/></div></div></template>
<style>
.stack-box { display: flex; flex-direction: column; justify-content: center; height: 100%; }
.stack { flex: none; }
.stack > [data-out] { display: none; }
</style>
