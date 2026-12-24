import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {startTicker} from './ticker.js'

let worker
beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('Worker', class {
        constructor() { worker = this }
        terminate = vi.fn()
    })
})
afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
})

it('ticks from the worker only', () => {
    const tick = vi.fn()
    const stop = startTicker(tick)
    vi.advanceTimersByTime(1000)
    expect(tick).not.toHaveBeenCalled()
    worker.onmessage()
    expect(tick).toHaveBeenCalledTimes(1)
    stop()
    expect(worker.terminate).toHaveBeenCalled()
})

it.each([
    ['fails to load', () => {}, () => { worker.onerror(); worker.onerror() }],
    ['cannot be created', () => vi.stubGlobal('Worker', class { constructor() { throw new Error() } }), () => {}]
])('ticks from the page when the worker %s', (_, before, after) => {
    before()
    const tick = vi.fn()
    const stop = startTicker(tick)
    after()
    vi.advanceTimersByTime(1000)
    expect(tick).toHaveBeenCalledTimes(10)
    stop()
    vi.advanceTimersByTime(1000)
    expect(tick).toHaveBeenCalledTimes(10)
})
