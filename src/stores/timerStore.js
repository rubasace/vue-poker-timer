import {defineStore} from 'pinia'
import {computed, onBeforeMount, onBeforeUnmount, onMounted, ref, shallowRef} from 'vue'
import {useTournamentInfoStore} from "@/stores/tournamentInfoStore.js"
import {extractClockParts, formatClockValue} from "@/util/formatUtils.js";
import * as clock from "@/util/clock.js";
import {exclusively, readJson} from "@/util/crossTab.js";
import {copyOldClock, dropCopyOnceStarted, oldClockUsed} from "@/util/oldClock.js";
import {startTicker} from "@/util/ticker.js";

const KEY = 'vue-poker-timer-clock'

// Keys of the previous version. They are never written: another tab may still be using them.
const readOldStatus = () => ({
    levelIndex: readJson(localStorage, 'vue-poker-timer-level-index'),
    levelTimer: readJson(localStorage, 'vue-poker-timer-level-timer'),
    tournamentStartTime: readJson(localStorage, 'vue-poker-timer-tournament-start-time'),
    active: readJson(localStorage, 'vue-poker-timer-tournament-start-time')
})

export const useTimerStore = defineStore('timerStore', () => {
    // Not part of the public state: localStorage holds the truth, these are what this tab knows of it
    const saved = shallowRef(null)
    const now = ref(Date.now())
    let savedJson = null

    const levels = () => useTournamentInfoStore().levels

    const state = computed(() => saved.value
        ? clock.settle(saved.value, levels(), now.value)
        : clock.fromStatus({}, levels(), now.value))

    const levelIndex = computed(() => state.value.levelIndex)
    const levelTimer = computed(() => clock.secondsAt(state.value, now.value))
    const tournamentStartTime = computed(() => state.value.startTime)
    const active = computed(() => state.value.running)
    const dueCues = computed(() => clock.dueCues(state.value, now.value))

    const clockValue = computed(() => {
        return formatClockValue(levelTimer.value)
    })

    const clockParts = computed(() => {
        return extractClockParts(levelTimer.value)
    });

    const write = (newState) => {
        savedJson = JSON.stringify(newState)
        localStorage.setItem(KEY, savedJson)
        saved.value = newState
    }

    const read = () => {
        now.value = Date.now()
        const json = localStorage.getItem(KEY)
        if (json !== null && json === savedJson) {
            return
        }
        const stored = readJson(localStorage, KEY)
        if (stored) {
            savedJson = json
            saved.value = stored
        } else {
            write(copyOldClock(readOldStatus(), levels(), now.value))
        }
    }

    // Every change starts from what is saved at that moment, one tab at a time
    const update = (change = state => state) => exclusively(KEY, () => {
        read()
        const settled = clock.settle(saved.value, levels(), now.value)
        const newState = change(settled, now.value)
        if (newState !== saved.value) {
            write(newState === settled ? newState : dropCopyOnceStarted(newState))
        }
    })

    // A tournament may have been started in a tab of the previous version after its clock was copied
    const load = () => {
        read()
        const oldStatus = readOldStatus()
        if (oldClockUsed(saved.value, oldStatus, levels(), now.value)) {
            write(copyOldClock(oldStatus, levels(), now.value))
        }
    }

    const tick = () => {
        read()
        if (state.value !== saved.value) {
            update()
        }
    }

    const reduceLevel = () => update((state, now) => clock.changeLevel(state, levels(), -1, now))

    const incrementLevel = () => update((state, now) => clock.changeLevel(state, levels(), 1, now))

    const addSeconds = (seconds) => update((state, now) => clock.adjust(state, seconds, now))

    const reduceSeconds = (seconds) => addSeconds(-seconds)

    const toggle = () => update(clock.toggle)

    const setStartTime = () => update((state, now) => ({...state, startTime: now}))

    const resetStore = () => update((state, now) => clock.fromStatus({}, levels(), now))

    /** The clock in the format of the exported files. */
    const exportStatus = () => ({
        levelIndex: levelIndex.value,
        levelTimer: levelTimer.value,
        tournamentStartTime: tournamentStartTime.value,
        active: active.value
    })

    const importStatus = (status) => {
        if (status && Object.keys(status).length > 0) {
            update((state, now) => clock.fromStatus({...exportStatus(), ...status}, levels(), now))
        }
    }

    let stopTicker = null

    onBeforeMount(load)

    onMounted(() => {
        window.addEventListener('storage', tick)
        stopTicker = startTicker(tick)
    })

    onBeforeUnmount(() => {
        window.removeEventListener('storage', tick)
        stopTicker?.()
    })

    return {
        levelIndex,
        levelTimer,
        tournamentStartTime,
        active,
        dueCues,
        clockValue,
        clockParts,
        reduceLevel,
        incrementLevel,
        addSeconds,
        reduceSeconds,
        toggle,
        setStartTime,
        resetStore,
        exportStatus,
        importStatus
    }
})
