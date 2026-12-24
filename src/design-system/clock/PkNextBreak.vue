<script setup>
/* How long until the next break, and how long it is. Without `seconds` there is none left. */
import { computed } from 'vue'
import PkFit from './PkFit.vue'
import { formatClock, speakClock } from './format.js'

const props = defineProps({
  seconds: { type: Number, default: 0 },
  minutes: { type: Number, default: 0 }
})
const note = computed(() => props.minutes ? `for ${props.minutes} min` : '')
</script>
<template>
  <dl class="pk-next">
    <dt class="pk-next-label">Next break</dt>
    <dd class="pk-next-value"><PkFit v-if="seconds" :text="`${formatClock(seconds)} ${note}`"><span class="pk-sr">{{ speakClock(seconds) }}</span><span class="pk-next-time" aria-hidden="true">{{ formatClock(seconds) }}</span><span v-if="note" class="pk-next-aside">&nbsp;{{ note }}</span></PkFit>
      <PkFit v-else text="None left"/></dd>
  </dl>
</template>
