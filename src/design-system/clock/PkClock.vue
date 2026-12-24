<script setup>
/* The clock as one piece: what is being played, the time, and the rack. What the room must know (paused, last minute, break) is a plate
 * in the first line, always in the same place and always in words, so nothing below ever moves or gets covered. */
import { computed } from 'vue'
import { Coffee, Pause, Timer } from '@lucide/vue'
import PkClockDigits from './PkClockDigits.vue'
import PkLevelProgress from './PkLevelProgress.vue'
import { clockState } from './format.js'

const props = defineProps({
  /** 'Level 7', 'Break'. */
  title: { type: String, required: true },
  seconds: { type: Number, required: true },
  duration: { type: Number, required: true },
  /** Seconds added to the level: see PkLevelProgress. */
  added: { type: Number, default: 0 },
  paused: Boolean,
  onBreak: Boolean,
  urgentAt: { type: Number, default: 60 },
  adjustable: Boolean
})
defineEmits(['adjust'])
const state = computed(() => clockState(props))
const plate = computed(() => ({
  paused: { text: 'Paused', icon: Pause },
  urgent: { text: 'Last minute', icon: Timer },
  break: { text: 'On break', icon: Coffee }
})[state.value])
</script>
<template>
  <section class="pk-clock" :class="[`pk-clock--${state}`, { 'pk-clock--on-break': onBreak }]" aria-label="Clock">
    <header class="pk-clock-head">
      <h2 class="pk-clock-title">{{ title }}</h2>
      <span v-if="plate" class="pk-clock-plate" role="status"><component :is="plate.icon" :stroke-width="2.6" aria-hidden="true"/>{{ plate.text }}</span>
      <slot name="actions"/>
    </header>
    <PkClockDigits v-bind="{ seconds, paused, onBreak, urgentAt, adjustable }" @adjust="value => $emit('adjust', value)"/>
    <PkLevelProgress v-bind="{ seconds, duration, added, paused, onBreak, urgentAt }"/>
  </section>
</template>
<style>
.pk-clock { display: grid; grid-template-columns: minmax(0, 1fr); gap: max(1.6 * var(--pk-u), 12px * var(--pk-floor, 1)); min-width: 0; font-family: var(--pk-font); }
.pk-clock-head { display: flex; align-items: center; justify-content: space-between; gap: max(1.5 * var(--pk-u), 10px * var(--pk-floor, 1)); min-height: calc(var(--pk-stage-title) * 1.4); }
.pk-clock-title { margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--pk-stage-title); font-weight: var(--pk-weight-bold); font-stretch: var(--pk-width-wide); line-height: 1.15; color: var(--pk-clock-level); }
/* Paused or in its last minute, a break is still a break. */
.pk-clock--on-break .pk-clock-title { color: var(--pk-state-break); }
.pk-clock-plate {
  --_fill: var(--pk-state-paused); --_on: var(--pk-on-state-paused);
  display: inline-flex; align-items: center; gap: .35em; flex: none; padding: .24em .6em .24em .45em; border-radius: .18em; background: var(--_fill); color: var(--_on);
  font-size: var(--pk-stage-title); font-weight: var(--pk-weight-bold); line-height: 1; animation: pk-show var(--pk-dur-base) var(--pk-ease-out);
}
.pk-clock-plate svg { width: .95em; height: .95em; }
.pk-clock--urgent .pk-clock-plate { --_fill: var(--pk-state-urgent); --_on: var(--pk-on-state-urgent); }
.pk-clock--break .pk-clock-plate { --_fill: var(--pk-state-break); --_on: var(--pk-on-state-break); }
</style>
