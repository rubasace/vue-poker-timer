import {beforeEach, expect, it, vi} from 'vitest'
import {reactive} from 'vue'
import {useClockSounds} from './useClockSounds.js'
import {playOnce} from '@/util/cueClaim.js'

let timerStore, customizationStore
vi.mock('@/stores/timerStore.js', () => ({useTimerStore: () => timerStore}))
vi.mock('@/stores/customizationStore.js', () => ({useCustomizationStore: () => customizationStore}))
vi.mock('@/util/cueClaim.js', () => ({playOnce: vi.fn()}))

const audio = {play: async () => {}, pause: () => {}}

beforeEach(() => {
    playOnce.mockClear()
    timerStore = reactive({dueCues: [{kind: 'level', at: Date.now()}]})
    customizationStore = {newLevelAudio: audio, newBreakAudio: audio, oneMinuteAudio: null}
})

const isStillDue = () => {
    useClockSounds()
    return playOnce.mock.calls[0][1].isStillDue
}

it('goes on while the cue is due', () => {
    expect(isStillDue()()).toBe(true)
})

it('gives up when the sound is set to none meanwhile', () => {
    const due = isStillDue()
    customizationStore.newLevelAudio = null
    expect(due()).toBe(false)
})

it('gives up when the clock is reset meanwhile', () => {
    const due = isStillDue()
    timerStore.dueCues = []
    expect(due()).toBe(false)
})

it('does not claim a cue without a sound', () => {
    timerStore.dueCues = [{kind: 'one-minute', at: Date.now()}]
    useClockSounds()
    expect(playOnce).not.toHaveBeenCalled()
})

it('stops at once a sound that starts after the clock was reset', async () => {
    let start
    const slow = {play: () => new Promise(resolve => { start = resolve }), pause: vi.fn()}
    customizationStore.newLevelAudio = slow
    useClockSounds()
    const playing = playOnce.mock.calls[0][1].play()
    timerStore.dueCues = []
    start()
    await playing
    expect(slow.pause).toHaveBeenCalledTimes(1)
})
