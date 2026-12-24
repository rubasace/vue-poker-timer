<script setup>
/* How long until the next break, and how long it is. Without `seconds` there is none left. */
import PtFit from './PtFit.vue'
import { formatClock, speakClock } from './format.js'

defineProps({
  seconds: { type: Number, default: 0 },
  minutes: { type: Number, default: 0 }
})
</script>
<template>
  <dl class="pt-next">
    <dt class="pt-next-label">Next break</dt>
    <dd class="pt-next-value"><PtFit :text="seconds ? formatClock(seconds) : 'None left'" :aria-label="seconds ? speakClock(seconds) : undefined"/></dd>
    <dd v-if="seconds && minutes" class="pt-next-note"><PtFit :text="`for ${minutes} min`"/></dd>
  </dl>
</template>
