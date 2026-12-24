<script setup>
/* One line that always fits its box. A value too long gets narrower first, on the font's width axis, and only then smaller, so it keeps
 * its height, which is what carries across a room, for as long as it can. It measures again when the box or the shape of the text
 * changes, not on every tick: 17:46 and 17:45 have the same shape, since digits are all one width. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  /** The text, to know when its shape changes. */
  text: { type: [String, Number], required: true },
  align: { type: String, default: 'start' }
})
const box = ref(null)
const line = ref(null)
const shape = computed(() => String(props.text).replace(/\d/g, '0'))
let observer

function fit() {
  if (!box.value) return
  const room = box.value.clientWidth
  const { style } = box.value
  const measure = squeeze => {
    style.setProperty('--_squeeze', squeeze)
    return line.value.getBoundingClientRect().width
  }
  style.removeProperty('--_scale')
  const wide = measure(0)
  if (!room || wide <= room) return
  const narrow = measure(1)
  if (narrow >= room) return style.setProperty('--_scale', Math.floor(room / narrow * 1000) / 1000)
  // Advance widths are linear along the axis between two of the font's masters, near enough to correct once.
  let squeeze = (wide - room) / (wide - narrow)
  for (let i = 0; i < 4 && measure(Math.min(1, squeeze)) > room; i++) squeeze += .04
}
onMounted(() => {
  observer = new ResizeObserver(fit)
  observer.observe(box.value)
  const stage = box.value.closest('.pk-stage')
  if (stage) observer.observe(stage)
  document.fonts?.ready.then(fit)
  document.fonts?.addEventListener('loadingdone', fit)
  fit()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  document.fonts?.removeEventListener('loadingdone', fit)
})
watch(shape, () => nextTick(fit))
</script>
<template>
  <span ref="box" class="pk-fit" :style="{ textAlign: align }"><span ref="line" class="pk-fit-line"><slot>{{ text }}</slot></span></span>
</template>
<style>
.pk-fit { --_wide: var(--pk-width-normal); display: block; width: 100%; min-width: 0; white-space: nowrap; font-variant-numeric: tabular-nums; }
.pk-fit-line { display: inline-block; font-size: calc(1em * var(--_scale, 1)); font-stretch: calc(var(--_wide) + (var(--pk-width-narrow) - var(--_wide)) * var(--_squeeze, 0)); }
</style>
