import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {playOnce} from './cueClaim.js'
import {withStorageLock} from './crossTab.js'

const cue = {kind: 'level', at: 1000}
let storage, lock

beforeEach(() => {
    const items = new Map()
    storage = {getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value)}
    const queues = {}
    lock = (name, fn) => queues[name] = (queues[name] ?? Promise.resolve()).then(fn)
})

const tab = (play, {of = cue, isStillDue = () => true} = {}) =>
    playOnce(of, {play, isStillDue, storage, lock, propagation: 0, retry: 0})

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

    it('retries a sound that was not ready, still in a single tab', async () => {
        let attempts = 0
        const slow = vi.fn(async () => {
            if (++attempts < 4) {
                throw Object.assign(new Error(), {name: 'AbortError'})
            }
        })
        const results = await Promise.all([tab(slow), tab(slow)])
        expect(results.filter(Boolean)).toHaveLength(1)
        expect(attempts).toBe(4)
    })

    it('stops retrying when the cue is no longer due', async () => {
        const never = vi.fn(async () => { throw Object.assign(new Error(), {name: 'AbortError'}) })
        let checks = 0
        expect(await tab(never, {isStillDue: () => ++checks <= 3})).toBe(false)
        expect(never).toHaveBeenCalledTimes(3)
    })

    it('does not retry in a tab that may not play', async () => {
        const blocked = vi.fn(async () => { throw Object.assign(new Error(), {name: 'NotAllowedError'}) })
        expect(await tab(blocked)).toBe(false)
        expect(blocked).toHaveBeenCalledTimes(1)
    })
})

describe('without Web Locks', () => {
    beforeEach(() => {
        vi.useFakeTimers()
        const {getItem, setItem} = storage
        const items = new Set()
        storage = {
            getItem: key => items.has(key) ? getItem(key) : null,
            setItem: (key, value) => { items.add(key); setItem(key, value) },
            removeItem: key => items.delete(key)
        }
        lock = (name, fn) => withStorageLock(name, fn, storage)
    })
    afterEach(() => vi.useRealTimers())

    it('plays in a single tab', async () => {
        const play = vi.fn(async () => {})
        const results = Promise.all([tab(play), tab(play), tab(play)])
        await vi.runAllTimersAsync()
        expect((await results).filter(Boolean)).toHaveLength(1)
        expect(play).toHaveBeenCalledTimes(1)
    })

    it('goes to the tab whose claim is still there when both wrote one', async () => {
        const mine = vi.fn(async () => {})
        const result = withStorageLock('x', mine, storage)
        // Another tab that had not seen the claim yet
        storage.setItem('x-claim', JSON.stringify({id: 'other', until: Date.now() + 1000}))
        await vi.advanceTimersByTimeAsync(900)
        expect(mine).not.toHaveBeenCalled()
        await vi.runAllTimersAsync()
        await result
        expect(mine).toHaveBeenCalledTimes(1)
    })

    it('lets the next tab try when the first one cannot play', async () => {
        const play = vi.fn(async () => {})
        const results = Promise.all([tab(async () => { throw new Error() }), tab(play)])
        await vi.runAllTimersAsync()
        expect(await results).toEqual([false, true])
    })
})
