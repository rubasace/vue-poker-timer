import {watch} from "vue";
import {useTimerStore} from "@/stores/timerStore.js";
import {useCustomizationStore} from "@/stores/customizationStore.js";
import {CUE_WINDOW} from "@/util/clock.js";
import {playOnce} from "@/util/cueClaim.js";

const AUDIO = {
    'level': 'newLevelAudio',
    'break': 'newBreakAudio',
    'one-minute': 'oneMinuteAudio'
}
const START_TIMEOUT_MS = 1000
const PLAY_MS = 5000

async function playSound(audio, isStillDue) {
    // It may be loading, or never start in a tab that was never visible. Pausing makes play() reject
    // with AbortError, so another tab can try meanwhile; the loading goes on.
    const timeout = setTimeout(() => audio.pause(), START_TIMEOUT_MS)
    try {
        await audio.play()
    } finally {
        clearTimeout(timeout)
    }
    const stop = () => {
        audio.pause()
        audio.currentTime = 0
    }
    if (isStillDue()) {
        setTimeout(stop, PLAY_MS)
    } else {
        stop()
    }
}

/** Plays the clock's cues, each one in a single tab. */
export function useClockSounds() {
    const timerStore = useTimerStore()
    const customizationStore = useCustomizationStore()
    const attempted = {}

    const audioOf = (cue) => customizationStore[AUDIO[cue.kind]]

    // Until the sound starts, the clock may have been reset or the sound set to none
    const isCueDue = (cue) =>
        Date.now() - cue.at < CUE_WINDOW &&
        timerStore.dueCues.some(({kind, at}) => kind === cue.kind && at === cue.at) &&
        Boolean(audioOf(cue))

    watch(() => timerStore.dueCues, (cues) => {
        for (const cue of cues) {
            if (attempted[cue.kind] === cue.at) {
                continue
            }
            attempted[cue.kind] = cue.at
            if (audioOf(cue)) {
                const isStillDue = () => isCueDue(cue)
                playOnce(cue, {play: () => playSound(audioOf(cue), isStillDue), isStillDue})
            }
        }
    }, {immediate: true})
}
