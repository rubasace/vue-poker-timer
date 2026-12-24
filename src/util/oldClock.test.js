import {describe, expect, it} from 'vitest'
import {adjust, resume, settle} from './clock.js'
import {copyOldClock, dropCopyOnceStarted, oldClockUsed} from './oldClock.js'

const T0 = 1_700_000_000_000
const MINUTE = 60 * 1000
const levels = [{minutes: 20}, {minutes: 20}, {minutes: 20}]

// As read from the old keys: the flag and the start time are the same value
const old = (levelIndex, levelTimer, flag) => ({levelIndex, levelTimer, tournamentStartTime: flag, active: flag})
const idle = old(0, 1200, 0)
const none = old(null, null, null)
const used = (copiedStatus, status, now = T0 + 10 * MINUTE, structure = levels) =>
    oldClockUsed(copyOldClock(copiedStatus, levels, T0), status, structure, now)

describe('a tab of the previous version, used after its clock was copied', () => {
    it.each([
        ['started from an idle clock', idle, old(1, 1196, true)],
        ['started when nothing was saved', none, old(0, 1190, true)],
        ['started and paused', idle, old(1, 900, false)],
        ['paused', old(1, 1000, true), old(1, 700, false)],
        ['resumed', old(1, 1000, false), old(1, 700, true)],
        ['restarted', old(1, 1000, true), old(0, 1100, true)],
        ['given more time', old(1, 1000, true), old(1, 1100, true)],
        ['moved to a later level', old(0, 1100, true), old(2, 1100, true)]
    ])('%s: its clock is taken', (_, copied, status) => {
        expect(used(copied, status)).toBe(true)
    })
})

describe('a leftover tab of the previous version', () => {
    it.each([
        ['unchanged', idle, idle],
        ['with nothing saved', none, none],
        ['opened, never started', none, idle],
        ['running on time', old(1, 1000, true), old(1, 400, true)],
        ['running late', old(1, 1000, true), old(1, 900, true)],
        ['running into the next level', old(0, 300, true), old(1, 903, true)]
    ])('%s: its clock is ignored', (_, copied, status) => {
        expect(used(copied, status)).toBe(false)
    })

    it('is ignored when only the level structure has changed', () => {
        expect(used(none, none, T0, [{minutes: 5}])).toBe(false)
        expect(used(idle, idle, T0, [{minutes: 5}])).toBe(false)
    })

    it('cannot replace a tournament started here', () => {
        const started = dropCopyOnceStarted(resume(copyOldClock(idle, levels, T0), T0))
        expect(oldClockUsed(started, old(2, 100, true), levels, T0 + MINUTE)).toBe(false)
    })

    it('cannot replace a running tournament that was copied and then changed here', () => {
        const changed = dropCopyOnceStarted(adjust(copyOldClock(old(1, 1000, true), levels, T0), 60, T0))
        expect(oldClockUsed(changed, old(1, 700, false), levels, T0 + MINUTE)).toBe(false)
    })
})

it('changing the clock without starting it, or a level ending, keeps the link with the old clock', () => {
    const adjusted = dropCopyOnceStarted(adjust(copyOldClock(idle, levels, T0), 60, T0))
    expect(oldClockUsed(adjusted, old(1, 1196, true), levels, T0 + MINUTE)).toBe(true)
    const later = settle(copyOldClock(old(0, 10, true), levels, T0), levels, T0 + MINUTE)
    expect(oldClockUsed(later, old(1, 1100, false), levels, T0 + 2 * MINUTE)).toBe(true)
})
