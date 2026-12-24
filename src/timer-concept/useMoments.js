/* Takes the demo to a moment, through what the stores offer: the clock imports a status as it does from a file. */
import { nextTick } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { useEntriesStore } from '@/stores/entriesStore.js'
import { useTimerStore } from '@/stores/timerStore.js'
import { useTournamentInfoStore } from '@/stores/tournamentInfoStore.js'
import { indexOf, moments } from './demo.js'
import { isDemo } from './tournament.js'

const HOUR = 3600 * 1000
export function useMoments(setPrizes) {
  const timer = useTimerStore()
  const info = useTournamentInfoStore()
  const people = useEntriesStore()
  const shown = useLocalStorage('poker-clock-concept-demo-moment', { id: null, at: 0 })

  async function go(id) {
    if (!isDemo) return
    const moment = moments.find(moment => moment.id === id)
    const { of } = moment
    Object.assign(info, structuredClone(of.info))
    Object.assign(people, of.entries, { remainingPlayers: moment.remaining, kos: of.entries.entries + of.entries.reentries - moment.remaining })
    setPrizes(of.prizes)
    // The clock reads the structure from storage's side of the store, so that goes first.
    await nextTick()
    await timer.importStatus({ levelIndex: indexOf(moment, of.info.levels), levelTimer: moment.seconds, tournamentStartTime: Date.now() - 3 * HOUR, active: !moment.paused })
    shown.value = { id, at: Date.now() }
  }
  /** The first visit, or a demo somebody left running hours ago, which would open on its last level. */
  const begin = () => {
    if (isDemo && Date.now() - shown.value.at > 3 * HOUR) return go('running')
  }
  return { go, begin, shown }
}
