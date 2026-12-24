<script setup>
/* The clock as one piece: what is being played, the time, and the rack. What the room must know (paused, last minute, break) is a plate
 * in the first line, always in the same place and always in words, so nothing below ever moves or gets covered. */
import { computed } from 'vue'
import { Coffee, Pause, Timer } from '@lucide/vue'
import PtClockDigits from './PtClockDigits.vue'
import PtLevelProgress from './PtLevelProgress.vue'
import { clockState } from './format.js'

const props = defineProps({
  /** 'Level 7', 'Break'. */
  title: { type: String, required: true },
  seconds: { type: Number, required: true },
  duration: { type: Number, required: true },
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
  <section class="pt-clock" :class="`pt-clock--${state}`" aria-label="Clock">
    <header class="pt-clock-head">
      <h2 class="pt-clock-title">{{ title }}</h2>
      <span v-if="plate" class="pt-clock-plate" role="status"><component :is="plate.icon" :stroke-width="2.6" aria-hidden="true"/>{{ plate.text }}</span>
      <slot name="actions"/>
    </header>
    <PtClockDigits v-bind="{ seconds, paused, onBreak, urgentAt, adjustable }" @adjust="value => $emit('adjust', value)"/>
    <PtLevelProgress v-bind="{ seconds, duration, paused, onBreak, urgentAt }"/>
  </section>
</template>
<style>
.pt-clock { display: grid; grid-template-columns: minmax(0, 1fr); gap: max(1.6 * var(--pt-u), 12px * var(--pt-floor, 1)); min-width: 0; font-family: var(--pt-font); }
.pt-clock-head { display: flex; align-items: center; justify-content: space-between; gap: max(1.5 * var(--pt-u), 10px * var(--pt-floor, 1)); min-height: calc(var(--pt-stage-title) * 1.4); }
.pt-clock-title { margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--pt-stage-title); font-weight: var(--pt-weight-bold); font-stretch: var(--pt-width-wide); line-height: 1.15; color: var(--pt-clock-level); }
.pt-clock--break .pt-clock-title { color: var(--pt-state-break); }
.pt-clock-plate {
  --_fill: var(--pt-state-paused); --_on: var(--pt-on-state-paused);
  display: inline-flex; align-items: center; gap: .35em; flex: none; padding: .24em .6em .24em .45em; border-radius: .18em; background: var(--_fill); color: var(--_on);
  font-size: var(--pt-stage-title); font-weight: var(--pt-weight-bold); line-height: 1; animation: pt-show var(--pt-dur-base) var(--pt-ease-out);
}
.pt-clock-plate svg { width: .95em; height: .95em; }
.pt-clock--urgent .pt-clock-plate { --_fill: var(--pt-state-urgent); --_on: var(--pt-on-state-urgent); }
.pt-clock--break .pt-clock-plate { --_fill: var(--pt-state-break); --_on: var(--pt-on-state-break); }
</style>
