import {describe, expect, it} from 'vitest'
import {
    adjust, changeLevel, CUE_WINDOW, dueCues, fromStatus, pause, resume, secondsAt, settle, toggle
} from './clock.js'

const T0 = 1_700_000_000_000
const SECOND = 1000
const MINUTE = 60 * SECOND

// Ends (from the start): 10, 15 (break), 35, 36
const levels = [{minutes: 10}, {minutes: 5, break: true}, {minutes: 20}, {minutes: 1}]
const fresh = () => fromStatus({}, levels, T0)
const started = () => resume(fresh(), T0)
const at = (state, now) => {
    const settled = settle(state, levels, now)
    return [settled.levelIndex, secondsAt(settled, now)]
}

describe('time', () => {
    it('is the full first level, paused, before starting', () => {
        expect(fresh()).toMatchObject({levelIndex: 0, running: false, remaining: 10 * MINUTE, startTime: 0})
    })

    it('does not depend on how often it is looked at', () => {
        let ticked = started()
        for (let now = T0; now < T0 + 7 * MINUTE; now += 1037) {
            ticked = settle(ticked, levels, now)
        }
        expect(ticked).toEqual(started())
        expect(at(ticked, T0 + 7 * MINUTE)).toEqual([0, 180])
    })

    it('shows each second in full', () => {
        expect(at(started(), T0)).toEqual([0, 600])
        expect(at(started(), T0 + 999)).toEqual([0, 600])
        expect(at(started(), T0 + 1000)).toEqual([0, 599])
        expect(at(started(), T0 + 10 * MINUTE - 1)).toEqual([0, 1])
        expect(at(started(), T0 + 10 * MINUTE)).toEqual([1, 300])
    })
})

describe('settle', () => {
    it('counts the next level from the end of the previous one, not from the late tick', () => {
        expect(at(started(), T0 + 10 * MINUTE + 40 * SECOND)).toEqual([1, 260])
    })

    it('goes through several levels, breaks included', () => {
        expect(at(started(), T0 + 17 * MINUTE)).toEqual([2, 18 * 60])
    })

    it('gives the same result at once or level by level, and only advances once', () => {
        const now = T0 + 17 * MINUTE
        const once = settle(started(), levels, now)
        const stepped = settle(settle(started(), levels, T0 + 11 * MINUTE), levels, now)
        expect(stepped).toEqual(once)
        expect(settle(once, levels, now)).toBe(once)
    })

    it('stops at 0 in the last level', () => {
        const end = settle(started(), levels, T0 + 500 * MINUTE)
        expect(at(end, T0 + 900 * MINUTE)).toEqual([3, 0])
        expect(end.levelEnd.at).toBe(T0 + 36 * MINUTE)
        expect(settle(end, levels, T0 + 900 * MINUTE)).toBe(end)
    })

    it('gives a level added after the end its full time', () => {
        const end = settle(started(), levels, T0 + 500 * MINUTE)
        const now = T0 + 510 * MINUTE
        const next = settle(end, [...levels, {minutes: 15}], now)
        expect([next.levelIndex, secondsAt(next, now)]).toEqual([4, 15 * 60])
    })

    it('uses the new structure for the coming levels and leaves the current one alone', () => {
        const edited = [{minutes: 1}, {minutes: 7}, {minutes: 20}]
        expect(secondsAt(settle(started(), edited, T0 + 5 * MINUTE), T0 + 5 * MINUTE)).toBe(300)
        const now = T0 + 11 * MINUTE
        expect(secondsAt(settle(started(), edited, now), now)).toBe(360)
    })

    it('copes with levels without duration and with an empty structure', () => {
        const odd = [{minutes: 1}, {minutes: null}, {minutes: 0}, {minutes: 2}]
        const state = resume(fromStatus({}, odd, T0), T0)
        expect(settle(state, odd, T0 + MINUTE)).toMatchObject({levelIndex: 3, deadline: T0 + 3 * MINUTE})
        expect(settle(state, [], T0 + MINUTE)).toMatchObject({levelIndex: 0, deadline: null, remaining: 0})
    })
})

describe('actions', () => {
    it('keeps the remaining time while paused', () => {
        const paused = pause(started(), T0 + 4 * MINUTE + 300)
        expect(at(paused, T0 + 400 * MINUTE)).toEqual([0, 360])
        const resumed = resume(paused, T0 + 400 * MINUTE)
        expect(resumed.deadline).toBe(T0 + 406 * MINUTE - 300)
        expect(resumed.startTime).toBe(T0)
    })

    it('adjusts running and paused, never below 0', () => {
        expect(secondsAt(adjust(started(), 60, T0), T0)).toBe(660)
        expect(secondsAt(adjust(fresh(), -60, T0), T0)).toBe(540)
        expect(secondsAt(adjust(fresh(), -3600, T0), T0)).toBe(0)
        expect(at(adjust(started(), -3600, T0 + MINUTE), T0 + MINUTE)).toEqual([1, 300])
    })

    it('adjusts the last level once it is over, without ending it again', () => {
        const now = T0 + 500 * MINUTE
        const end = settle(started(), levels, now)
        expect(adjust(end, -60, now)).toBe(end)
        expect(at(adjust(end, 60, now), now + SECOND)).toEqual([3, 59])
    })

    it('changes level from its beginning, running or not, and stays within bounds', () => {
        const now = T0 + MINUTE
        expect(at(changeLevel(started(), levels, 1, now), now)).toEqual([1, 300])
        expect(changeLevel(fresh(), levels, 1, now)).toMatchObject({levelIndex: 1, running: false, remaining: 5 * MINUTE})
        const first = started()
        expect(changeLevel(first, levels, -1, now)).toBe(first)
        const last = {...first, levelIndex: 3}
        expect(changeLevel(last, levels, 1, now)).toBe(last)
    })
})

describe('structure shorter than the current level', () => {
    const beyond = fromStatus({levelIndex: 5, levelTimer: 100}, levels, T0)

    it('steps from the last level', () => {
        expect(changeLevel(beyond, levels, -1, T0)).toMatchObject({levelIndex: 2, remaining: 20 * MINUTE})
        expect(changeLevel(beyond, levels, 1, T0)).toMatchObject({levelIndex: 3, remaining: MINUTE})
        expect(changeLevel(beyond, levels.slice(0, 1), -1, T0)).toMatchObject({levelIndex: 0, remaining: 10 * MINUTE})
    })

    it('copes with no levels', () => {
        expect(changeLevel(fresh(), [], 1, T0).levelIndex).toBe(0)
        expect(changeLevel(beyond, [], -1, T0)).toMatchObject({levelIndex: 0, remaining: 0})
    })
})

describe('state from the previous version', () => {
    const status = {levelIndex: 2, levelTimer: 754}

    it('keeps level, remaining time and running', () => {
        // The start time shared its key with the running flag, so it reads "true"
        const state = fromStatus({...status, tournamentStartTime: true, active: true}, levels, T0)
        expect(state).toMatchObject({running: true, startTime: T0})
        expect(at(state, T0)).toEqual([2, 754])
    })

    it('keeps a paused clock paused', () => {
        const state = fromStatus({...status, tournamentStartTime: false, active: false}, levels, T0)
        expect(state).toMatchObject({levelIndex: 2, running: false, remaining: 754 * SECOND, startTime: 0})
    })

    it('keeps a start time that is one', () => {
        const state = fromStatus({...status, tournamentStartTime: 1234, active: 1234}, levels, T0)
        expect(state).toMatchObject({running: false, startTime: 1234})
    })

    it('starts from scratch without saved values', () => {
        expect(fromStatus({levelIndex: null, levelTimer: null, tournamentStartTime: null, active: null}, levels, T0))
            .toEqual(fresh())
        expect(fromStatus({levelIndex: 1, levelTimer: -1}, levels, T0).remaining).toBe(5 * MINUTE)
    })
})

describe('cues', () => {
    const cuesAt = (state, now) => dueCues(settle(state, levels, now), now)

    it('are due at their instant and for a short while', () => {
        const oneMinute = T0 + 9 * MINUTE
        expect(cuesAt(started(), oneMinute - 1)).toEqual([])
        expect(cuesAt(started(), oneMinute)).toEqual([{kind: 'one-minute', at: oneMinute}])
        expect(cuesAt(started(), oneMinute + CUE_WINDOW)).toEqual([])
    })

    it('identify a level end by its instant, however late the tab is', () => {
        const end = T0 + 10 * MINUTE
        expect(cuesAt(started(), end + 20)).toEqual([{kind: 'break', at: end}])
        expect(cuesAt(started(), end + 4000)).toEqual([{kind: 'break', at: end}])
    })

    it('use the break sound to enter and to leave a break', () => {
        expect(cuesAt(started(), T0 + 15 * MINUTE)).toEqual([{kind: 'break', at: T0 + 15 * MINUTE}])
        expect(cuesAt(started(), T0 + 35 * MINUTE)[0].kind).toBe('level')
    })

    it('are not replayed after a long absence', () => {
        expect(cuesAt(started(), T0 + 12 * MINUTE)).toEqual([])
    })

    it('do not repeat the last minute when pausing in it, and do when going back above it', () => {
        const now = T0 + 9 * MINUTE + 3 * SECOND
        const resumed = toggle(toggle(started(), now), now + 30 * SECOND)
        expect(cuesAt(resumed, now + 30 * SECOND)).toEqual([])
        const extended = adjust(started(), 5, now)
        expect(cuesAt(extended, now + 2 * SECOND)).toEqual([{kind: 'one-minute', at: now + 2 * SECOND}])
    })

    it('do not sound the last minute while paused before it', () => {
        const paused = pause(started(), T0 + 9 * MINUTE - 10)
        expect(cuesAt(paused, T0 + 9 * MINUTE + 10)).toEqual([])
    })

    it('do not sound for a manual level change', () => {
        expect(cuesAt(changeLevel(started(), levels, 1, T0 + 5), T0 + 6)).toEqual([])
    })
})
