const INTERVAL_MS = 100

/**
 * Calls tick regularly, from a worker: browsers slow down the timers of a hidden page, to as much as
 * one per minute, but not a worker's. The page's own timer does it until the worker's first message,
 * which may never come. Returns a stop function.
 */
export function startTicker(tick) {
    const interval = setInterval(tick, INTERVAL_MS)
    let worker = null
    try {
        worker = new Worker(new URL('./tickWorker.js', import.meta.url))
        worker.onmessage = () => {
            clearInterval(interval)
            tick()
        }
    } catch {
        // The interval goes on
    }
    return () => {
        worker?.terminate()
        clearInterval(interval)
    }
}
