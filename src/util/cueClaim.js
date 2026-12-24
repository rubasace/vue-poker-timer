import {exclusively, readJson} from "@/util/crossTab.js";

const KEY = 'vue-poker-timer-played-cues'
// Time for localStorage to reach the other tabs' processes before they get the lock
const PROPAGATION_MS = 200

/**
 * Plays a cue unless another tab already has. Tabs queue on a lock: the first one plays and leaves
 * a mark. If its `play` rejects (e.g. autoplay blocked) there is no mark, and the next one tries.
 * Resolves to whether this tab played it.
 */
export function playOnce(cue, {play, isStillDue, storage = localStorage, lock = exclusively, propagation = PROPAGATION_MS}) {
    return lock(`${KEY}-${cue.kind}`, async () => {
        const played = readJson(storage, KEY) ?? {}
        if (played[cue.kind] === cue.at || !isStillDue()) {
            return false
        }
        try {
            await play()
        } catch {
            return false
        }
        // Read again: a cue of another kind may have been marked while this one was starting
        storage.setItem(KEY, JSON.stringify({...readJson(storage, KEY), [cue.kind]: cue.at}))
        await new Promise(resolve => setTimeout(resolve, propagation))
        return true
    })
}
