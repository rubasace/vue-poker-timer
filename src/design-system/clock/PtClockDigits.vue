<script setup>
/* The time left. Every digit stands in a cell of the same width, so nothing moves when one changes. Over an hour the digits get narrower
 * to let the hour in, and keep their height. Paused dims them, and never covers them.
 * With `adjustable`, each part can be moved up and down by the director: `adjust` carries the seconds to add. */
import { computed } from 'vue'
import { ChevronDown, ChevronUp } from '@lucide/vue'
import PtFit from './PtFit.vue'
import { clockParts, clockState, formatClock, speakClock } from './format.js'

const props = defineProps({
  seconds: { type: Number, required: true },
  paused: Boolean,
  onBreak: Boolean,
  urgentAt: { type: Number, default: 60 },
  adjustable: Boolean,
  align: { type: String, default: 'start' }
})
const emit = defineEmits(['adjust'])
const text = computed(() => formatClock(props.seconds))
const state = computed(() => clockState(props))
const parts = computed(() => {
  const words = text.value.split(':')
  const units = [['hour', 3600], ['minute', 60], ['second', 1]].slice(-words.length)
  return words.map((digits, i) => ({ digits, unit: units[i][0], step: units[i][1] }))
})
const canReduce = step => props.seconds >= step || (step < 3600 && clockParts(props.seconds).hours > 0)
</script>
<template>
  <div class="pt-clock-digits" :class="[`pt-clock-digits--${state}`, { 'pt-clock-digits--adjustable': adjustable }]" role="timer" :aria-label="`${speakClock(seconds)} left${paused ? ', paused' : ''}`">
    <PtFit :text="text" :align="align">
      <template v-for="(part, p) in parts" :key="part.unit">
        <span v-if="p" class="pt-clock-colon" aria-hidden="true">:</span>
        <span class="pt-clock-part">
          <button v-if="adjustable" type="button" class="pt-clock-adjust pt-clock-adjust--up" :aria-label="`Add one ${part.unit}`" @click="emit('adjust', part.step)"><ChevronUp aria-hidden="true"/></button>
          <span v-for="(digit, i) in part.digits" :key="part.digits.length - i" class="pt-clock-cell" aria-hidden="true">{{ digit }}</span>
          <button v-if="adjustable" type="button" class="pt-clock-adjust pt-clock-adjust--down" :disabled="!canReduce(part.step)" :aria-label="`Take one ${part.unit} off`" @click="emit('adjust', -part.step)"><ChevronDown aria-hidden="true"/></button>
        </span>
      </template>
    </PtFit>
  </div>
</template>
<style>
.pt-clock-digits { width: 100%; font: var(--pt-weight-bold) var(--pt-stage-digits)/.8 var(--pt-font); color: var(--pt-clock-digits); transition: color var(--pt-dur-base) var(--pt-ease); }
.pt-clock-digits .pt-fit { --_wide: var(--pt-width-wide); }
.pt-clock-part { position: relative; display: inline-block; }
.pt-clock-cell { display: inline-block; width: 1ch; text-align: center; }
.pt-clock-colon { display: inline-block; color: var(--pt-clock-separator); translate: 0 -.045em; }
.pt-clock-digits--urgent :is(.pt-clock-cell, .pt-clock-colon) { color: var(--pt-state-urgent); }
.pt-clock-digits--break :is(.pt-clock-cell, .pt-clock-colon) { color: var(--pt-state-break); }
.pt-clock-digits--paused :is(.pt-clock-cell, .pt-clock-colon) { opacity: .5; }

.pt-clock-digits--adjustable { padding-block: max(44px, .17em); }
.pt-clock-adjust {
  position: absolute; inset-inline: 0; margin: auto; display: grid; place-items: center; width: max(44px, .7em); height: max(40px, .15em); padding: 0; border: 0; border-radius: var(--pt-radius-md); background: none;
  color: var(--pt-clock-control); cursor: pointer; font-size: inherit; opacity: 0; transition: opacity var(--pt-dur-fast) var(--pt-ease), color var(--pt-dur-fast) var(--pt-ease);
}
.pt-clock-adjust svg { width: max(28px, .13em); height: max(28px, .13em); }
.pt-clock-adjust--up { bottom: 100%; }
.pt-clock-adjust--down { top: 100%; }
.pt-clock-digits:is(:hover, :focus-within) .pt-clock-adjust { opacity: 1; }
@media (hover: hover) { .pt-clock-adjust:not(:disabled):hover { color: var(--pt-clock-control-hover); background: var(--pt-hover); } }
.pt-clock-adjust:focus-visible { outline: var(--pt-focus-ring); outline-offset: -2px; }
.pt-clock-digits .pt-clock-adjust:disabled { opacity: 0; }
@media (hover: none) { .pt-clock-adjust { opacity: 1; } }
</style>
