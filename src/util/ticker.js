const INTERVAL_MS = 100

/**
 * Calls tick regularly, from a worker: browsers slow down the timers of a hidden page, to as much as
 * one per minute, but not a worker's. Without a worker the page's own timer does it. Returns a stop function.
 */
export function startTicker(tick) {
    let interval = null
    let worker = null
    const useInterval = () => {
        interval ??= setInterval(tick, INTERVAL_MS)
    }
    try {
        worker = new Worker(new URL('./tickWorker.js', import.meta.url))
        worker.onmessage = tick
        worker.onerror = useInterval
    } catch {
        useInterval()
    }
    return () => {
        worker?.terminate()
        clearInterval(interval)
    }
}
