<script setup>
/* What is left of a level, as a rack of chips on edge: one a minute, cut in fives as a dealer cuts them to count. The minute being played
 * goes down as it is spent; the ones gone leave their slot. Past an hour each chip is five minutes. */
import { computed } from 'vue'
import { clockState, speakClock } from './format.js'

const props = defineProps({
  /** Seconds left, and seconds the level lasts. */
  seconds: { type: Number, required: true },
  duration: { type: Number, required: true },
  paused: Boolean,
  onBreak: Boolean,
  urgentAt: { type: Number, default: 60 }
})
const state = computed(() => clockState(props))
// Time added past the end of the level makes the rack longer, not wrong.
const total = computed(() => Math.max(props.duration, props.seconds, 60))
const worth = computed(() => total.value > 3600 ? 300 : 60)
const count = computed(() => Math.ceil(total.value / worth.value))
const chips = computed(() => Array.from({ length: count.value }, (_, i) => {
  const after = (count.value - 1 - i) * worth.value
  return Math.min(1, Math.max(0, (props.seconds - after) / worth.value))
}))
const stacks = computed(() => {
  // Cut from the end, so the fives still to come are whole and the odd ones are the first to go.
  const first = count.value % 5
  const cut = first ? [chips.value.slice(0, first)] : []
  for (let i = first; i < count.value; i += 5) cut.push(chips.value.slice(i, i + 5))
  return cut
})
</script>
<template>
  <div class="pt-rack" :class="`pt-rack--${state}`" role="progressbar" aria-label="Level time left" aria-valuemin="0" :aria-valuemax="total" :aria-valuenow="Math.max(0, seconds)" :aria-valuetext="`${speakClock(seconds)} left`">
    <span v-for="(stack, s) in stacks" :key="s" class="pt-rack-stack" :style="{ flexGrow: stack.length }">
      <span v-for="(left, i) in stack" :key="i" class="pt-rack-slot"><span class="pt-rack-chip" :style="{ '--_left': left }"/></span>
    </span>
  </div>
</template>
<style>
.pt-rack { --_chip: var(--pt-progress); --_spot: color-mix(in srgb, var(--_chip) 30%, var(--pt-chip-pale)); display: flex; gap: .3em; width: 100%; height: 1em; font-size: max(3.2 * var(--pt-u), 22px * var(--pt-floor, 1)); }
.pt-rack-stack { display: flex; gap: .07em; flex-basis: 0; min-width: 0; }
.pt-rack-slot { position: relative; flex: 1; min-width: 0; overflow: hidden; border-radius: .09em; background: color-mix(in srgb, var(--pt-ink) 13%, transparent); }
/* A chip from the side: clay above and below, and the pale spot pressed into its edge. */
.pt-rack-chip {
  position: absolute; inset: 0; translate: 0 calc((1 - var(--_left)) * 100%);
  background: linear-gradient(var(--_chip) 36%, var(--_spot) 36% 64%, var(--_chip) 64%);
  transition: translate var(--pt-dur-tick) linear, opacity var(--pt-dur-base) var(--pt-ease);
}
.pt-rack--urgent { --_chip: var(--pt-state-urgent); }
.pt-rack--break { --_chip: var(--pt-state-break); }
.pt-rack--paused .pt-rack-chip { opacity: .5; }
</style>
