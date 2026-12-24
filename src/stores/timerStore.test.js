import {beforeEach, expect, it, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'
import {useTimerStore} from './timerStore.js'

vi.mock('@/stores/tournamentInfoStore.js', () => ({
    useTournamentInfoStore: () => ({levels: [{minutes: 20}, {minutes: 20}, {minutes: 20}]})
}))

const setOldKeys = (levelIndex, levelTimer, startTime) => {
    localStorage.setItem('vue-poker-timer-level-index', levelIndex)
    localStorage.setItem('vue-poker-timer-level-timer', levelTimer)
    localStorage.setItem('vue-poker-timer-tournament-start-time', startTime)
}
let timerStore
const shown = () => [timerStore.levelIndex, timerStore.levelTimer, timerStore.active]

beforeEach(async () => {
    const items = new Map()
    vi.stubGlobal('localStorage', {
        getItem: key => items.get(key) ?? null,
        setItem: (key, value) => items.set(key, String(value))
    })
    // The lifecycle hooks need a component; here the actions read the saved state themselves
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    setActivePinia(createPinia())
    timerStore = useTimerStore()
    setOldKeys(0, 1200, 0)
    await timerStore.addSeconds(0)
})

it('finds a tournament started in an old tab instead of starting the idle clock', async () => {
    setOldKeys(1, 1100, true)
    await timerStore.toggle()
    expect(shown()).toEqual([1, 1100, true])
    await timerStore.toggle()
    expect(shown()).toEqual([1, 1100, false])
})

it('starts the idle clock when the old one was not used, and ignores the old one from then on', async () => {
    await timerStore.toggle()
    expect(shown()).toEqual([0, 1200, true])
    setOldKeys(1, 1100, true)
    await timerStore.toggle()
    expect(shown()).toEqual([0, 1200, false])
})

it('resets even if an old tab is running', async () => {
    setOldKeys(1, 1100, true)
    await timerStore.resetStore()
    expect(shown()).toEqual([0, 1200, false])
})
