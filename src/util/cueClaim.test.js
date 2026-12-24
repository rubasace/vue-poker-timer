import {beforeEach, describe, expect, it, vi} from 'vitest'
import {playOnce} from './cueClaim.js'

const cue = {kind: 'level', at: 1000}
let storage, lock

beforeEach(() => {
    const items = new Map()
    storage = {getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value)}
    const queues = {}
    lock = (name, fn) => queues[name] = (queues[name] ?? Promise.resolve()).then(fn)
})

const tab = (play, {of = cue, isStillDue = () => true} = {}) =>
    playOnce(of, {play, isStillDue, storage, lock, propagation: 0})

describe('playOnce', () => {
    it('plays in a single tab', async () => {
        const play = vi.fn(async () => {})
        expect(await Promise.all([tab(play), tab(play), tab(play)])).toEqual([true, false, false])
        expect(play).toHaveBeenCalledTimes(1)
    })

    it('lets the next tab try when the first one cannot play', async () => {
        const blocked = vi.fn(async () => { throw new Error('NotAllowedError') })
        const play = vi.fn(async () => {})
        expect(await Promise.all([tab(blocked), tab(play), tab(play)])).toEqual([false, true, false])
    })

    it('does not play when the turn comes too late', async () => {
        const play = vi.fn()
        expect(await tab(play, {isStillDue: () => false})).toBe(false)
        expect(play).not.toHaveBeenCalled()
    })

    it('keeps each cue apart', async () => {
        const play = vi.fn(async () => {})
        await Promise.all([tab(play), tab(play, {of: {kind: 'one-minute', at: 1000}})])
        await tab(play, {of: {...cue, at: 2000}})
        expect(play).toHaveBeenCalledTimes(3)
        expect(await tab(play, {of: {kind: 'one-minute', at: 1000}})).toBe(false)
    })
})
