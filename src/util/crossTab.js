export function readJson(storage, key) {
    try {
        return JSON.parse(storage.getItem(key))
    } catch {
        return null
    }
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

/** Runs fn while no other tab is running one with the same name. Without Web Locks it just runs it. */
export const exclusively = async (name, fn) =>
    navigator.locks ? navigator.locks.request(name, fn) : fn()

// A claim is trusted once it has survived this long, so that every tab has seen it
const SETTLE_MS = 150
// The claim of a tab that was closed expires. Longer than anything that runs under it, even with the
// slowed-down timers of a hidden tab.
const LEASE_MS = 5000

/**
 * Web Locks only exist in secure contexts, not on plain http in a LAN. This does the same for short
 * tasks with localStorage: write a claim, wait, and go on only if no other tab has written over it.
 */
export async function withStorageLock(name, fn, storage = localStorage) {
    const key = `${name}-claim`
    const id = `${Date.now()}-${Math.random()}`
    const isMine = () => readJson(storage, key)?.id === id
    while (!isMine()) {
        const claim = readJson(storage, key)
        if (!claim || Date.now() >= claim.until) {
            storage.setItem(key, JSON.stringify({id, until: Date.now() + LEASE_MS}))
        }
        await sleep(SETTLE_MS)
    }
    try {
        return await fn()
    } finally {
        if (isMine()) {
            storage.removeItem(key)
        }
    }
}
