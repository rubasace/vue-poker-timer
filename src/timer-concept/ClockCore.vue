<script setup>
/* What never moves: level, state, time, blinds with their ante, what comes next. The state is the colour of the first line, behind a word,
 * so the digits and the blinds keep all their contrast in every state. The chips stand in that line too, away from between the time and
 * the blinds. On a break the blinds are the ones play returns to, smaller and under the name
 * of their level, and the line below says when. */
import { computed } from 'vue'
import { Coffee, Hourglass, Pause, Timer } from '@lucide/vue'
import { PkBlinds, PkClockDigits, PkFit, PkLevelProgress, clockState, formatTime } from '@/design-system'
import { blindsOf } from './sections.js'

const props = defineProps({ game: { type: Object, required: true } })
const state = computed(() => clockState(props.game))
/** Nobody is playing: the word takes the room of the chips, to be read from the far tables. */
const still = computed(() => props.game.paused || props.game.onBreak)
const word = computed(() => ({
  paused: props.game.started ? { text: 'Paused', icon: Pause } : { text: 'Not started', icon: Hourglass },
  urgent: { text: props.game.seconds ? 'Last minute' : 'Time’s up', icon: Timer }
})[state.value])
const blinds = computed(() => {
  const level = props.game.onBreak ? props.game.next : props.game.level
  return level && blindsOf(level, props.game.short)
})
const next = computed(() => {
  const { following, next, onBreak, backAt, level, short } = props.game
  if (onBreak) return next ? { lead: 'Back', text: backAt ? `at ${formatTime(backAt)}` : 'when the clock starts' } : { text: 'End of the last level' }
  if (!following) return { text: 'Last level' }
  if (!following.break) return { blinds: blindsOf(following, short) }
  if (!next) return { lead: 'Next', text: `Break, ${following.minutes} min` }
  // The line has room for the ante or for the break. The ante gives way when it is the big blind, as it nearly always is.
  const blinds = blindsOf(next, short)
  return { blinds: { ...blinds, ante: next.ante === next.bigBlind ? 0 : next.ante, tail: `after a ${following.minutes} min break` } }
})
</script>
<template>
  <section class="core" :class="[`core--${state}`, { 'core--on-break': game.onBreak }]" aria-label="Clock">
    <div class="core-in">
      <header class="core-bar">
        <h2 class="core-level" :class="{ 'core-level--alone': game.onBreak && !game.paused }"><Coffee v-if="game.onBreak" aria-hidden="true"/>{{ game.onBreak ? 'Break' : `Level ${game.number}` }}</h2>
        <span class="core-state" role="status"><PkFit v-if="game.paused && word" :text="word.text" align="end"><component :is="word.icon" :stroke-width="2.6" aria-hidden="true"/>&nbsp;{{ word.text }}</PkFit><template v-else-if="word"><component :is="word.icon" :stroke-width="2.6" aria-hidden="true"/>{{ word.text }}</template></span>
        <PkLevelProgress v-if="!still" class="core-rack" :seconds="game.seconds" :duration="game.duration" :added="game.added" :urgent-at="-1"/>
      </header>
      <PkClockDigits class="core-digits" steady align="center" :seconds="game.seconds" :paused="game.paused" :on-break="game.onBreak" :hours="game.hours"/>
      <div class="core-blinds">
        <p v-if="game.onBreak && blinds" class="core-blinds-of">Level {{ game.number + 1 }} blinds</p>
        <PkBlinds v-if="blinds" inline v-bind="blinds"/>
      </div>
      <div class="core-next">
        <PkBlinds v-if="next.blinds" inline lead="Next" v-bind="next.blinds"/>
        <PkFit v-else :text="`${next.lead ?? ''} ${next.text}`" align="center"><span v-if="next.lead" class="core-lead">{{ next.lead }}&nbsp;</span>{{ next.text }}</PkFit>
      </div>
    </div>
  </section>
</template>
<style>
/* It fills whatever box it is given: every size is a share of that box, so closing a column makes all of it bigger. */
.core { container-type: size; min-width: 0; min-height: 0; }
.core-in {
  --_fill: transparent; --_on: var(--pk-clock-level);
  display: grid; grid-template-columns: minmax(0, 1fr); align-content: center; gap: min(3.7cqh, 6cqw); width: min(100%, 188cqh); height: 100%; margin-inline: auto; font-family: var(--pk-font);
}
.core--paused .core-in { --_fill: var(--pk-state-paused); --_on: var(--pk-on-state-paused); }
.core--on-break .core-in { --_fill: var(--pk-state-break); --_on: var(--pk-on-state-break); }
.core--on-break.core--paused .core-in { --_fill: var(--pk-state-paused); --_on: var(--pk-on-state-paused); }
.core--urgent .core-in { --_fill: var(--pk-state-urgent); --_on: var(--pk-on-state-urgent); }

.core-bar { position: relative; display: flex; align-items: center; gap: .5em; min-width: 0; height: 1.75em; padding-inline: .42em; color: var(--_on); font-size: min(7.4cqh, 6.4cqw); font-weight: var(--pk-weight-bold); line-height: 1; white-space: nowrap; }
.core-bar::before { content: ""; position: absolute; z-index: -1; inset: 0; border-radius: .16em; background: var(--_fill); }
:is(.core--paused, .core--urgent, .core--on-break) .core-bar::before { animation: core-bar var(--pk-dur-enter) var(--pk-ease-out); }
@keyframes core-bar { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
.core--running:not(.core--on-break) .core-bar { padding-inline: 0; }
.core-level { display: flex; align-items: center; gap: .3em; flex: none; margin: 0; font-size: 1em; font-stretch: 112%; }
.core-state { display: flex; align-items: center; gap: .28em; flex: none; }
.core-level--alone { flex: 1; justify-content: center; font-size: 1.5em; }
.core--paused .core-state { flex: 1; min-width: 0; font-size: 1.5em; }
.core--paused .core-state svg { vertical-align: -.12em; }
.core-bar svg { width: .95em; height: .95em; flex: none; }
.core-rack { --pk-progress: var(--_on); flex: 1; justify-content: flex-end; min-width: 0; }
.core--running:not(.core--on-break) .core-rack { --pk-progress: inherit; }
:is(.core--paused, .core--urgent, .core--on-break) .core-rack { --pk-chip-pale: var(--_fill); }
:is(.core--paused, .core--urgent, .core--on-break) .core-rack .pk-rack-slot { background: color-mix(in srgb, var(--_on) 18%, transparent); }
.core-rack .pk-rack-piles { font-size: .235em; }
.core-rack .pk-rack-worth { font-size: .52em; color: inherit; }

.core-digits { --pk-stage-digits: min(54cqh, 50cqw); }
.core-blinds { --_row: min(22.5cqh, 20.5cqw); --pk-stage-blinds: var(--_row); display: flex; flex-direction: column; justify-content: center; height: calc(.95 * var(--_row)); line-height: .95; }
/* The same room, so nothing moves when the break comes. */
.core--on-break .core-blinds { --pk-stage-blinds: calc(.66 * var(--_row)); }
.core-blinds-of { margin: 0; font-size: calc(.27 * var(--_row)); font-weight: var(--pk-weight-bold); line-height: 1.1; text-align: center; color: var(--pk-state-break); }
.core-next { --pk-stage-blinds: min(10cqh, 9cqw); --pk-blinds-value: var(--pk-next-value); font-size: var(--pk-stage-blinds); font-weight: var(--pk-weight-bold); line-height: 1.08; color: var(--pk-next-value); }
.core-next .pk-blinds-word { font-size: .62em; }
.core-next .pk-blinds-ante .pk-blinds-word { font-size: .8em; }
.core-next .pk-blinds-tail { color: var(--pk-state-break); }
.core-lead { font-size: .62em; font-weight: var(--pk-weight-medium); color: var(--pk-blinds-label); }
@media (prefers-reduced-motion: reduce) { .core-bar::before { animation: none !important; } }
</style>
