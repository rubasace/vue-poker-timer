<script setup>
/* What is left of a level, as chips on the table: flat piles of five, the way a dealer cuts them to count. A chip has one size, so a short
 * level has fewer chips, not wider ones. They go from the end: the last pile is the one being played, from the top down, and the chip on
 * top shortens as its minute is spent.
 *
 * What a chip is worth comes from the planned length alone, so adding time adds chips and never changes the ones there. When it is not a
 * minute, it says so beside the piles. */
import { computed, ref, watch } from 'vue'
import { chipWorth, clockState, speakClock } from './format.js'

const props = defineProps({
  /** Seconds left, and the seconds the level was planned to last. */
  seconds: { type: Number, required: true },
  duration: { type: Number, required: true },
  /** Seconds the director has added to the level so far (less those taken off). Keep it with the level, so a reload draws the same piles.
   *  Without it, the piles still grow when `seconds` goes past the plan, for as long as this is on screen. */
  added: { type: Number, default: 0 },
  paused: Boolean,
  onBreak: Boolean,
  urgentAt: { type: Number, default: 60 }
})
const state = computed(() => clockState(props))
const most = ref(props.seconds)
// Back at exactly the plan: a level has just started.
watch(() => [props.seconds, props.duration], ([seconds, duration], [, before]) =>
  most.value = seconds === duration || duration !== before ? seconds : Math.max(most.value, seconds))

const total = computed(() => Math.max(props.duration + Math.max(0, props.added), most.value, props.seconds, 60))
const worth = computed(() => chipWorth(props.duration))
const count = computed(() => Math.ceil(total.value / worth.value))
const piles = computed(() => Array.from({ length: Math.ceil(count.value / 5) }, (_, p) =>
  Array.from({ length: Math.min(5, count.value - p * 5) }, (_, i) => Math.min(1, Math.max(0, props.seconds / worth.value - p * 5 - i)))))
</script>
<template>
  <div class="pk-rack" :class="[`pk-rack--${state}`, { 'pk-rack--on-break': onBreak }]">
    <div class="pk-rack-piles" role="progressbar" aria-label="Level time left" aria-valuemin="0" :aria-valuemax="total" :aria-valuenow="Math.max(0, seconds)" :aria-valuetext="`${speakClock(seconds)} left`">
      <span v-for="(pile, p) in piles" :key="p" class="pk-rack-pile">
        <span v-for="(left, i) in pile" :key="i" class="pk-rack-slot"><span v-if="left" class="pk-rack-chip" :style="{ '--_left': left }"/></span>
      </span>
    </div>
    <span v-if="worth !== 60" class="pk-rack-worth">1 chip = {{ worth / 60 }} min</span>
  </div>
</template>
<style>
/* 1em is the thickness of a chip. Twelve piles, an hour, fill the width of the clock; more than that and all get narrower together. */
.pk-rack { --_chip: var(--pk-progress); --_spot: color-mix(in srgb, var(--_chip) 30%, var(--pk-chip-pale)); display: flex; align-items: flex-end; gap: calc(var(--pk-stage-label) * .8); min-width: 0; font-family: var(--pk-font); }
.pk-rack-piles { display: flex; flex: 0 1 auto; align-items: flex-end; gap: .55em; min-width: 0; height: 5.48em; font-size: max(.86 * var(--pk-u), 5px * var(--pk-floor, 1)); }
.pk-rack-pile { display: flex; flex: 0 1 5.1em; flex-direction: column-reverse; gap: .12em; width: 5.1em; min-width: 0; }
.pk-rack-slot { position: relative; height: 1em; border-radius: .26em; background: color-mix(in srgb, var(--pk-clock-digits) 11%, transparent); }
/* A chip from the side: clay, and the pale spots pressed into its edge. */
.pk-rack-chip {
  position: absolute; inset: 0; border-radius: inherit; clip-path: inset(0 calc((1 - var(--_left)) * 100%) 0 0 round .26em);
  background: linear-gradient(90deg, var(--_chip) var(--_at), var(--_spot) var(--_at) calc(var(--_at) + 17%), var(--_chip) calc(var(--_at) + 17%) calc(var(--_at) + 50%), var(--_spot) calc(var(--_at) + 50%) calc(var(--_at) + 67%), var(--_chip) calc(var(--_at) + 67%));
  transition: clip-path var(--pk-dur-tick) linear, opacity var(--pk-dur-base) var(--pk-ease);
}
/* Nobody lines the spots up. */
.pk-rack-slot { --_at: 9%; }
.pk-rack-slot:nth-child(2) { --_at: 25%; }
.pk-rack-slot:nth-child(3) { --_at: 15%; }
.pk-rack-slot:nth-child(4) { --_at: 5%; }
.pk-rack-slot:nth-child(5) { --_at: 20%; }
.pk-rack-worth { flex: none; font-size: var(--pk-stage-label); font-weight: var(--pk-weight-medium); line-height: 1; white-space: nowrap; color: var(--pk-stat-label); }
.pk-rack--on-break { --_chip: var(--pk-state-break); }
.pk-rack--urgent { --_chip: var(--pk-state-urgent); }
.pk-rack--paused .pk-rack-chip { opacity: .5; }
</style>
