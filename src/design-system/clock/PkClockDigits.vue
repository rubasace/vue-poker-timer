<script setup>
/* The time left. Every digit stands in a cell of the same width, so nothing moves when one changes. Over an hour the digits get narrower
 * to let the hour in, and keep their height. Paused dims them, and never covers them.
 * With `adjustable`, each part can be moved up and down by the director: `adjust` carries the seconds to add. */
import { computed } from 'vue'
import { ChevronDown, ChevronUp } from '@lucide/vue'
import PkFit from './PkFit.vue'
import { clockParts, clockState, formatClock, speakClock } from './format.js'

const props = defineProps({
  seconds: { type: Number, required: true },
  paused: Boolean,
  onBreak: Boolean,
  urgentAt: { type: Number, default: 60 },
  /** Over an hour, 1:23:22; without it 83:22, which keeps four big digits. */
  hours: { type: Boolean, default: true },
  /** The digits keep their own colour whatever the state: for a screen that shows the state around them. */
  steady: Boolean,
  adjustable: Boolean,
  align: { type: String, default: 'start' }
})
const emit = defineEmits(['adjust'])
const text = computed(() => formatClock(props.seconds, props))
const state = computed(() => clockState(props))
const parts = computed(() => {
  const words = text.value.split(':')
  const units = [['hour', 3600], ['minute', 60], ['second', 1]].slice(-words.length)
  return words.map((digits, i) => ({ digits, unit: units[i][0], step: units[i][1] }))
})
const canReduce = step => props.seconds >= step || (step < 3600 && clockParts(props.seconds).hours > 0)
const look = computed(() => props.steady ? 'steady' : state.value)
</script>
<template>
  <div class="pk-clock-digits" :class="[`pk-clock-digits--${look}`, { 'pk-clock-digits--on-break': onBreak && !steady, 'pk-clock-digits--adjustable': adjustable }]" role="timer" :aria-label="`${speakClock(seconds)} left${paused ? ', paused' : ''}`">
    <PkFit :text="text" :align="align">
      <template v-for="(part, p) in parts" :key="part.unit">
        <span v-if="p" class="pk-clock-colon" aria-hidden="true">:</span>
        <span class="pk-clock-part">
          <button v-if="adjustable" type="button" class="pk-clock-adjust pk-clock-adjust--up" :aria-label="`Add one ${part.unit}`" @click="emit('adjust', part.step)"><ChevronUp aria-hidden="true"/></button>
          <span v-for="(digit, i) in part.digits" :key="part.digits.length - i" class="pk-clock-cell" aria-hidden="true">{{ digit }}</span>
          <button v-if="adjustable" type="button" class="pk-clock-adjust pk-clock-adjust--down" :disabled="!canReduce(part.step)" :aria-label="`Take one ${part.unit} off`" @click="emit('adjust', -part.step)"><ChevronDown aria-hidden="true"/></button>
        </span>
      </template>
    </PkFit>
  </div>
</template>
<style>
.pk-clock-digits { width: 100%; font: var(--pk-weight-bold) var(--pk-stage-digits)/.8 var(--pk-font); color: var(--pk-clock-digits); transition: color var(--pk-dur-base) var(--pk-ease); }
.pk-clock-digits .pk-fit { --_wide: var(--pk-width-wide); }
.pk-clock-part { position: relative; display: inline-block; }
.pk-clock-cell { display: inline-block; width: 1ch; text-align: center; }
.pk-clock-colon { display: inline-block; color: var(--pk-clock-separator); translate: 0 -.045em; }
.pk-clock-digits--on-break :is(.pk-clock-cell, .pk-clock-colon) { color: var(--pk-state-break); }
.pk-clock-digits--urgent :is(.pk-clock-cell, .pk-clock-colon) { color: var(--pk-state-urgent); }
.pk-clock-digits--paused :is(.pk-clock-cell, .pk-clock-colon) { opacity: .5; }

.pk-clock-digits--adjustable { padding-block: max(28px, .05em); }
.pk-clock-adjust {
  position: absolute; inset-inline: 0; margin: auto; display: grid; place-items: center; width: max(44px, .7em); height: max(40px, .12em); padding: 0; border: 0; border-radius: var(--pk-radius-md); background: none;
  color: var(--pk-clock-control); cursor: pointer; font-size: inherit; opacity: 0; transition: opacity var(--pk-dur-fast) var(--pk-ease), color var(--pk-dur-fast) var(--pk-ease);
}
.pk-clock-adjust svg { width: max(28px, .13em); height: max(28px, .13em); }
.pk-clock-adjust--up { bottom: 100%; }
.pk-clock-adjust--down { top: 100%; }
.pk-clock-digits:is(:hover, :focus-within) .pk-clock-adjust { opacity: 1; }
@media (hover: hover) { .pk-clock-adjust:not(:disabled):hover { color: var(--pk-clock-control-hover); background: var(--pk-hover); } }
.pk-clock-adjust:focus-visible { outline: var(--pk-focus-ring); outline-offset: -2px; }
.pk-clock-digits .pk-clock-adjust:disabled { opacity: 0; }
@media (hover: none) { .pk-clock-adjust { opacity: 1; } }
</style>
