import {fromStatus, remainingAt, settle} from "@/util/clock.js";

/**
 * A tab that is still on the previous version keeps writing its own keys. The state copied from them
 * remembers what it copied (`copied`: those values and when), until a tournament is started here.
 */

export const copyOldClock = (status, levels, now) => ({
    ...fromStatus(status, levels, now),
    copied: {...status, at: now}
})

/** What an action leaves: a tournament started here no longer depends on the old keys. */
export const dropCopyOnceStarted = (state) =>
    state.copied && state.startTime ? {...state, copied: null} : state

const isBefore = (a, aNow, b, bNow) =>
    a.levelIndex < b.levelIndex ||
    (a.levelIndex === b.levelIndex && remainingAt(a, aNow) > remainingAt(b, bNow))

/**
 * Whether somebody used the old clock after it was copied. A running one also changes when nobody
 * touches it: it moves forward, on time or late. That must not replace this clock, which is on time.
 */
export function oldClockUsed(state, status, levels, now) {
    const {copied} = state
    if (!copied || ['levelIndex', 'levelTimer', 'active'].every(key => status[key] === copied[key])) {
        return false
    }
    if (!status.levelIndex && status.tournamentStartTime === 0) {
        return false // Never started: nothing to lose
    }
    if (copied.active !== true || status.active !== true) {
        return true
    }
    const before = fromStatus(copied, levels, copied.at)
    const current = fromStatus(status, levels, now)
    return isBefore(current, now, before, copied.at) || isBefore(settle(before, levels, now), now, current, now)
}
