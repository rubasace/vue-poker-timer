import {exclusively, readJson, withStorageLock} from "@/util/crossTab.js";

const KEY = 'vue-poker-timer-played-cues'
// Time for localStorage to reach the other tabs' processes before they get the lock
const PROPAGATION_MS = 200
const RETRY_MS = 250

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))
const defaultLock = (name, fn) => navigator.locks ? exclusively(name, fn) : withStorageLock(name, fn)

/**
 * Plays a cue unless another tab already has. Tabs queue on a lock: the first one plays and leaves
 * a mark. If its `play` rejects there is no mark, and the next one tries. A tab whose sound was just
 * not ready (AbortError) queues again while the cue is due; one that may not play doesn't.
 * Resolves to whether this tab played it.
 */
export async function playOnce(cue, {
    play, isStillDue, storage = localStorage, lock = defaultLock, propagation = PROPAGATION_MS, retry = RETRY_MS
}) {
    const attempt = async () => {
        const played = readJson(storage, KEY) ?? {}
        if (played[cue.kind] === cue.at || !isStillDue()) {
            return 'skipped'
        }
        try {
            await play()
        } catch (error) {
            return error?.name === 'AbortError' ? 'not ready' : 'failed'
        }
        // Read again: a cue of another kind may have been marked while this one was starting
        storage.setItem(KEY, JSON.stringify({...readJson(storage, KEY), [cue.kind]: cue.at}))
        await sleep(propagation)
        return 'played'
    }
    let outcome
    while ((outcome = await lock(`${KEY}-${cue.kind}`, attempt)) === 'not ready') {
        await sleep(retry)
    }
    return outcome === 'played'
}
