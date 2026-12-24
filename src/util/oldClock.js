import {fromStatus} from "@/util/clock.js";

/**
 * A tab that is still on the previous version keeps writing its own keys. While the clock copied from
 * them isn't running, the state remembers what was copied (`copied`), to notice a later use of the old one.
 * Once it runs here, the old keys no longer count.
 */

export const unlinkIfRunning = (state) =>
    state.running && state.copied ? {...state, copied: null} : state

export const copyOldClock = (status, levels, now) =>
    unlinkIfRunning({...fromStatus(status, levels, now), copied: status})

/** Whether the old clock has been used since it was copied. One that was never started doesn't count. */
export const oldClockUsed = ({copied}, status) =>
    Boolean(copied) &&
    ['levelIndex', 'levelTimer', 'active'].some(key => status[key] !== copied[key]) &&
    (status.levelIndex > 0 || status.tournamentStartTime !== 0)
