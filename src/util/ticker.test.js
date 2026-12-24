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

it('ticks from the page until the worker answers, then only from the worker', () => {
    const tick = vi.fn()
    const stop = startTicker(tick)
    vi.advanceTimersByTime(300)
    expect(tick).toHaveBeenCalledTimes(3)
    worker.onmessage()
    expect(tick).toHaveBeenCalledTimes(4)
    vi.advanceTimersByTime(1000)
    expect(tick).toHaveBeenCalledTimes(4)
    stop()
    expect(worker.terminate).toHaveBeenCalled()
})

it.each([
    ['never answers', () => {}],
    ['cannot be created', () => vi.stubGlobal('Worker', class { constructor() { throw new Error() } })]
])('keeps ticking from the page when the worker %s', (_, before) => {
    before()
    const tick = vi.fn()
    const stop = startTicker(tick)
    vi.advanceTimersByTime(60_000)
    expect(tick).toHaveBeenCalledTimes(600)
    stop()
    vi.advanceTimersByTime(1000)
    expect(tick).toHaveBeenCalledTimes(600)
})
