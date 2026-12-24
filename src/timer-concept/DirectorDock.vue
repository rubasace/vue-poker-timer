<script setup>
/* What the director does while people play: the clock, and who comes in and goes out. It stands on the bottom margin, which the screen keeps
 * free for it, so it never covers the time or the blinds. Undo is a button here and not a notice, which would. */
import { computed, shallowRef } from 'vue'
import { CirclePlus, Repeat, Undo2, UserMinus, UserPlus } from '@lucide/vue'
import { PkButton, PkClockControls, PkIconButton, formatChips } from '@/design-system'
import { useEntriesStore } from '@/stores/entriesStore.js'
import { useTimerStore } from '@/stores/timerStore.js'
import { useTournamentInfoStore } from '@/stores/tournamentInfoStore.js'

const timer = useTimerStore()
const people = useEntriesStore()
const info = useTournamentInfoStore()
const done = shallowRef([])
const actions = computed(() => [
  { id: 'register', label: 'Register', icon: UserPlus, can: true, run: people.registerPlayer, undo: people.unRegisterPlayer },
  { id: 'knock out', label: 'Knock out', icon: UserMinus, can: people.remainingPlayers > 1, run: people.eliminatePlayer, undo: people.undoElimination },
  info.reentryEnabled && { id: 're-entry', label: 'Re-entry', icon: Repeat, can: people.remainingPlayers < people.entries, run: people.addReentry, undo: people.removeReentry },
  info.addonEnabled && { id: 'add-on', label: 'Add-on', icon: CirclePlus, can: true, run: people.addAddon, undo: people.removeAddon },
  info.doubleAddonEnabled && { id: 'double add-on', label: 'Double', icon: CirclePlus, can: true, run: people.addDoubleAddon, undo: people.removeDoubleAddon }
].filter(Boolean))
// Another tournament, or another moment of it: there is nothing of it to undo.
timer.$onAction(({ name }) => ['importStatus', 'resetStore'].includes(name) && (done.value = []))
const said = shallowRef('')
const say = text => said.value = `${text}. ${people.remainingPlayers} of ${people.entries} players left`
function run(action) {
  action.run()
  done.value = [...done.value.slice(-49), action]
  say(`Done: ${action.id}`)
}
function undo() {
  const action = done.value.at(-1)
  if (!action) return
  action.undo()
  done.value = done.value.slice(0, -1)
  say(`Undone: ${action.id}`)
}
const last = computed(() => done.value.at(-1))
</script>
<template>
  <div class="dock">
    <PkClockControls
      :paused="!timer.active" :can-previous="timer.levelIndex > 0" :can-next="timer.levelIndex < info.levels.length - 1" :can-reduce="timer.levelTimer >= 60"
      @toggle="timer.toggle()" @previous="timer.reduceLevel()" @next="timer.incrementLevel()" @adjust="seconds => timer.addSeconds(seconds)"
    />
    <div class="dock-people" role="group" aria-label="Players">
      <p class="dock-count"><strong>{{ formatChips(people.remainingPlayers) }}</strong> of {{ formatChips(people.entries) }}</p>
      <PkButton v-for="action in actions" :key="action.id" class="dock-action" variant="ghost" :icon="action.icon" :disabled="!action.can" @click="run(action)">{{ action.label }}</PkButton>
      <PkIconButton :icon="Undo2" :label="last ? `Undo ${last.id}` : 'Nothing to undo'" size="lg" :disabled="!last" @click="undo"/>
    </div>
    <span class="pk-sr" role="status">{{ said }}</span>
  </div>
</template>
<style>
.dock { display: flex; justify-content: center; gap: var(--pk-space-2); }
.dock-people { display: inline-flex; align-items: center; gap: var(--pk-space-1); padding: var(--pk-space-2); border: var(--pk-border) solid var(--pk-line); border-radius: var(--pk-radius-lg); background: var(--pk-surface); }
.dock-count { margin: 0; padding-inline: var(--pk-space-3) var(--pk-space-2); font: var(--pk-weight-regular) var(--pk-text-md)/1.1 var(--pk-font); font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--pk-ink-muted); }
.dock-count strong { font-weight: var(--pk-weight-bold); color: var(--pk-ink); }
.dock .dock-action { min-height: var(--pk-control-lg); padding-inline: var(--pk-space-3); }
/* Not much width: the icon goes over its word. */
@media (max-width: 1180px) {
  .dock .dock-action { padding-inline: 6px; min-width: 66px; font-size: var(--pk-text-xs); }
  .dock-action .pk-button-content { flex-direction: column; gap: 4px; }
  .dock-action svg { width: 20px; height: 20px; }
  .dock-count { padding-inline: var(--pk-space-2); font-size: var(--pk-text-sm); text-align: center; }
  .dock-count strong { display: block; font-size: var(--pk-text-lg); }
}
@media (max-width: 940px) { .dock .pk-controls .pk-controls-time { min-width: 0; padding-inline: 6px; } .dock > * { padding: var(--pk-space-1); } .dock > .pk-controls { gap: 0; } }
@media (max-width: 860px) and (orientation: landscape) { .dock-count { display: none; } .dock .dock-action { min-width: 58px; padding-inline: 2px; } }
@media (max-width: 760px) and (orientation: portrait) {
  .dock { flex-direction: column; gap: 6px; }
  .dock > .pk-controls { justify-content: space-between; }
  .dock .dock-action { flex: 1 1 0; min-width: 0; padding-inline: 0; }
}
</style>
