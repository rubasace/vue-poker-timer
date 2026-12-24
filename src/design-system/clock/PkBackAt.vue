<script setup>
/* The one thing a player asks on a break: when to be back. A time of day, because nobody at the bar can see the clock. */
import { computed } from 'vue'
import PkFit from './PkFit.vue'
import { formatTime } from './format.js'

const props = defineProps({
  /** When play resumes: a Date, or its milliseconds. Null while the clock is paused, since then nobody knows. */
  at: { type: [Date, Number], default: null },
  locale: { type: String, default: undefined }
})
const text = computed(() => props.at === null ? 'On hold' : formatTime(props.at, props.locale))
</script>
<template>
  <dl class="pk-back">
    <dt class="pk-back-label">{{ at === null ? 'Back' : 'Back at' }}</dt>
    <dd class="pk-back-value"><PkFit :text="text"/></dd>
  </dl>
</template>
<style>
.pk-back { min-width: 0; margin: 0; font-family: var(--pk-font); }
.pk-back-label { font-size: var(--pk-stage-label); font-weight: var(--pk-weight-medium); line-height: 1.2; color: var(--pk-state-break); }
.pk-back-value { margin: 0; font-size: var(--pk-stage-blinds); font-weight: var(--pk-weight-bold); line-height: 1.08; color: var(--pk-blinds-value); }
</style>
