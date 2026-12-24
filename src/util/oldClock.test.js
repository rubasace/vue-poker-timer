import {describe, expect, it} from 'vitest'
import {changeLevel, resume} from './clock.js'
import {copyOldClock, oldClockUsed, unlinkIfRunning} from './oldClock.js'

const T0 = 1_700_000_000_000
const levels = [{minutes: 20}, {minutes: 20}, {minutes: 20}]

const old = (levelIndex, levelTimer, active, tournamentStartTime = active) =>
    ({levelIndex, levelTimer, active, tournamentStartTime})
const idle = old(0, 1200, false, 0)
const none = old(null, null, false, null)
const used = (copied, status) => oldClockUsed(copyOldClock(copied, levels, T0), status)

describe('while the copied clock is not running', () => {
    it.each([
        ['started', idle, old(1, 1196, true)],
        ['started when nothing was saved', none, old(0, 1190, true)],
        ['started and paused', idle, old(0, 900, false)],
        ['resumed', old(1, 1000, false), old(1, 700, true)]
    ])('the old clock is taken when it was %s', (_, copied, status) => {
        expect(used(copied, status)).toBe(true)
    })

    it.each([
        ['is the same', old(1, 1000, false), old(1, 1000, false)],
        ['has never had anything saved', none, none],
        ['was opened but never started', none, idle],
        ['only had its start time rewritten', old(1, 1000, false), old(1, 1000, false, null)]
    ])('the old clock is ignored when it %s', (_, copied, status) => {
        expect(used(copied, status)).toBe(false)
    })

    it('changing it here without starting it keeps the link', () => {
        const moved = unlinkIfRunning(changeLevel(copyOldClock(idle, levels, T0), levels, 1, T0))
        expect(oldClockUsed(moved, old(1, 1196, true))).toBe(true)
    })
})

describe('once the clock runs here', () => {
    const paused = old(1, 700, false)
    const restarted = old(0, 1100, true)

    it('nothing done in an old tab counts, if it was copied running', () => {
        expect(used(old(1, 1000, true), paused)).toBe(false)
        expect(used(old(1, 1000, true), restarted)).toBe(false)
    })

    it('nothing done in an old tab counts, if it was started here', () => {
        const started = unlinkIfRunning(resume(copyOldClock(idle, levels, T0), T0))
        expect(oldClockUsed(started, paused)).toBe(false)
        expect(oldClockUsed(started, restarted)).toBe(false)
    })
})
