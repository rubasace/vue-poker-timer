/* The tournament as the screen reads it: the stores, and what App.vue works out from them today. Nothing here writes to a store. */
import { computed } from 'vue'
import { useNow } from '@vueuse/core'
import { useEntriesStore } from '@/stores/entriesStore.js'
import { useTimerStore } from '@/stores/timerStore.js'
import { useTournamentInfoStore } from '@/stores/tournamentInfoStore.js'
import { useStored } from './stored.js'
import { isDemo } from './tournament.js'

/** Seconds given to the level being played, for the rack to add chips instead of changing them. The timer does not keep it, so it is
 *  counted here from what this page does. */
function useAdded(timer) {
  const saved = useStored(isDemo ? 'poker-clock-concept-demo-added' : 'poker-clock-concept-added', { level: 0, seconds: 0 })
  timer.$onAction(({ name, args, after }) => {
    const by = { addSeconds: args[0], reduceSeconds: -args[0] }[name]
    const left = timer.levelTimer
    after(() => {
      if (by) saved.value = { level: timer.levelIndex, seconds: added.value + Math.max(by, -left) }
      else if (['reduceLevel', 'incrementLevel', 'importStatus', 'resetStore'].includes(name)) saved.value = { level: timer.levelIndex, seconds: 0 }
    })
  })
  const added = computed(() => saved.value.level === timer.levelIndex ? saved.value.seconds : 0)
  return added
}

/** `core` is the layout's: how to write a long level and millions, for everything on the screen. */
export function useGame(core) {
  const timer = useTimerStore()
  const info = useTournamentInfoStore()
  const people = useEntriesStore()
  const added = useAdded(timer)
  const now = useNow({ interval: 1000 })

  let back = 0
  const backAt = computed(() => {
    if (!timer.active) return null
    const at = now.value.getTime() + timer.levelTimer * 1000
    // The two tick apart: without this the minute could go back and forth for a second.
    if (Math.abs(at - back) > 2500) back = at
    return back
  })

  return computed(() => {
    const level = info.currentLevel ?? { smallBlind: 0, bigBlind: 0, ante: 0, minutes: 0 }
    const collected = people.entries * info.entryFee + people.reentries * info.reentryFee + (people.addons + people.doubleAddons * 2) * info.addonFee + info.addedPrize
    const onBreak = Boolean(level.break)
    return {
      ...core.value,
      levels: info.levels, index: timer.levelIndex, level, onBreak,
      number: info.levels.slice(0, timer.levelIndex + 1).filter(entry => !entry.break).length,
      following: info.next, next: info.nextLevel?.break ? undefined : info.nextLevel,
      seconds: timer.levelTimer, duration: level.minutes * 60, added: added.value, paused: !timer.active, started: Boolean(timer.tournamentStartTime), backAt: backAt.value,
      breakIn: info.nextLevelSecondsUntilBreak, breakMinutes: info.nextBreak?.minutes ?? 0,
      series: info.tournamentSeries, name: info.tournamentName, currency: info.currency.code,
      remaining: people.remainingPlayers, entries: people.entries, reentries: people.reentries, addons: people.addons, doubleAddons: people.doubleAddons,
      reentryEnabled: info.reentryEnabled, addonEnabled: info.addonEnabled, doubleAddonEnabled: info.doubleAddonEnabled,
      entryFee: info.entryFee, entryRake: info.entryRake, reentryFee: info.reentryFee, reentryRake: info.reentryRake, initialStack: info.initialStack,
      totalChips: info.initialStack * (people.entries + people.reentries) + (people.addons + people.doubleAddons * 2) * info.addonStack,
      // On a break nobody plays the last blinds: what a stack is worth is in the ones to come.
      bigBlind: (onBreak ? info.nextLevel : level)?.bigBlind ?? 0,
      prizePool: { amount: Math.max(collected, info.guaranteedPrize), guaranteed: info.guaranteedPrize > collected },
      now: now.value
    }
  })
}
