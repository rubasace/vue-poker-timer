<script setup>
/* How long until the next break, and how long it is. Without `seconds` there is none left. */
import { computed } from 'vue'
import PtFit from './PtFit.vue'
import { formatClock, speakClock } from './format.js'

const props = defineProps({
  seconds: { type: Number, default: 0 },
  minutes: { type: Number, default: 0 }
})
const note = computed(() => props.minutes ? `for ${props.minutes} min` : '')
</script>
<template>
  <dl class="pt-next">
    <dt class="pt-next-label">Next break</dt>
    <dd class="pt-next-value"><PtFit v-if="seconds" :text="`${formatClock(seconds)} ${note}`"><span class="pt-sr">{{ speakClock(seconds) }}</span><span aria-hidden="true">{{ formatClock(seconds) }}</span><span v-if="note" class="pt-next-aside">&nbsp;{{ note }}</span></PtFit>
      <PtFit v-else text="None left"/></dd>
  </dl>
</template>
