/**
 * Pure arithmetic of the tournament clock. Nothing here counts time: the state only holds facts,
 * and what the clock shows is derived from them, the level structure and the current time.
 *
 * State:
 *  - levelIndex   level the clock was in when the state was written
 *  - running      whether the clock is running
 *  - deadline     running: instant (ms) the level ends. null when paused or when the last level is over
 *  - remaining    ms left in the level while there is no deadline
 *  - startTime    instant (ms) the tournament started, 0 if it hasn't
 *  - levelEnd     {at, isBreak} of the last level that ran out, null if none
 *  - oneMinuteAt  instant (ms) of the current "one minute left" cue, null if there is none
 *  - copied       only in a state copied from the previous version, see oldClock.js
 */

export const ONE_MINUTE = 60 * 1000
/** A cue is still worth playing this long after its instant; later it would only confuse. */
export const CUE_WINDOW = 10 * 1000

export const levelDuration = (level) => (Number(level?.minutes) || 0) * ONE_MINUTE

export const remainingAt = (state, now) =>
    state.deadline === null ? state.remaining : Math.max(state.deadline - now, 0)

/** Seconds to display: a level of 20 minutes shows 20:00 during its first second. */
export const secondsAt = (state, now) => Math.ceil(remainingAt(state, now) / 1000)

const run = (state, deadline, armOneMinute) => ({
    ...state,
    running: true,
    deadline,
    remaining: 0,
    oneMinuteAt: armOneMinute ? deadline - ONE_MINUTE : state.oneMinuteAt
})

// A cue whose instant has passed can stay (its age decides whether it sounds); a future one must go.
const dropFutureCue = (state, now) =>
    state.oneMinuteAt > now ? {...state, oneMinuteAt: null} : state

/** Puts the clock at the beginning of a level that starts at the given instant. */
const startLevel = (state, levels, levelIndex, at) => {
    const duration = levelDuration(levels[levelIndex])
    const next = {...state, levelIndex, oneMinuteAt: null}
    return state.running
        ? run(next, at + duration, duration >= ONE_MINUTE)
        : {...next, deadline: null, remaining: duration}
}

/**
 * Brings the state up to `now`, going through every level that ended meanwhile. It returns the same
 * object when there is nothing to do, and any tab that settles the same state gets the same result.
 */
export function settle(state, levels, now) {
    if (!state.running) {
        return state
    }
    if (state.deadline === null) {
        // The structure was over, but levels have been added since
        return state.levelIndex < levels.length - 1
            ? startLevel(state, levels, state.levelIndex + 1, now)
            : state
    }
    let settled = state
    while (settled.deadline !== null && now >= settled.deadline) {
        const {levelIndex, deadline} = settled
        const levelEnd = {
            at: deadline,
            isBreak: Boolean(levels[levelIndex]?.break || levels[levelIndex + 1]?.break)
        }
        settled = levelIndex < levels.length - 1
            ? {...startLevel(settled, levels, levelIndex + 1, deadline), levelEnd}
            : {...settled, deadline: null, remaining: 0, levelEnd}
    }
    return settled
}

// The actions below expect a settled state

export function pause(state, now) {
    return {...dropFutureCue(state, now), running: false, deadline: null, remaining: remainingAt(state, now)}
}

export function resume(state, now) {
    const {remaining} = state
    const startTime = state.startTime || now
    if (remaining === 0) {
        return {...state, startTime, running: true}
    }
    return {...run(state, now + remaining, remaining >= ONE_MINUTE), startTime}
}

export const toggle = (state, now) => state.running ? pause(state, now) : resume(state, now)

export function adjust(state, seconds, now) {
    const remaining = Math.max(remainingAt(state, now) + seconds * 1000, 0)
    if (!state.running) {
        return {...state, remaining}
    }
    if (state.deadline === null && remaining === 0) {
        return state
    }
    // Landing on a displayed 1:00 counts as reaching the last minute
    return run(dropFutureCue(state, now), now + remaining, Math.ceil(remaining / 1000) >= 60)
}

/**
 * Moves to another level, from its beginning. At either end it does nothing. If the structure has
 * become shorter than the current level, it counts from the last one.
 */
export function changeLevel(state, levels, delta, now) {
    const last = Math.max(levels.length - 1, 0)
    const levelIndex = Math.min(Math.max(Math.min(state.levelIndex, last) + delta, 0), last)
    return levelIndex === state.levelIndex ? state : startLevel(state, levels, levelIndex, now)
}

/**
 * State from loose values: the ones the previous version kept in localStorage or an exported file.
 * That version used one key for both the start time and the running flag, so the start time may be
 * unusable; a tournament that is running then counts as started now.
 */
export function fromStatus({levelIndex, levelTimer, tournamentStartTime, active} = {}, levels, now) {
    const index = Number.isInteger(levelIndex) && levelIndex > 0 ? levelIndex : 0
    const paused = {
        levelIndex: index,
        running: false,
        deadline: null,
        remaining: Number.isFinite(levelTimer) && levelTimer >= 0 ? levelTimer * 1000 : levelDuration(levels[index]),
        startTime: Number.isFinite(tournamentStartTime) ? tournamentStartTime : 0,
        levelEnd: null,
        oneMinuteAt: null
    }
    return active === true ? resume(paused, now) : paused
}

/** Cues whose instant has just passed. `at` identifies the cue in every tab. */
export function dueCues(state, now) {
    return [
        state.levelEnd && {kind: state.levelEnd.isBreak ? 'break' : 'level', at: state.levelEnd.at},
        state.oneMinuteAt !== null && {kind: 'one-minute', at: state.oneMinuteAt}
    ].filter(cue => cue && now >= cue.at && now - cue.at < CUE_WINDOW)
}
