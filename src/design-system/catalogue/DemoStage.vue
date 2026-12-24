<script setup>
/* The pieces together, as an example: a level being played, and a break. The real clock screen is designed apart, with these. */
import { computed } from 'vue'
import { PkBackAt, PkBlinds, PkClock, PkEventTitle, PkNextBreak, PkNextLevel, PkStage, PkStat, formatChips, formatMoney } from '@/design-system'

const props = defineProps({
  seconds: { type: Number, default: 1066 },
  duration: { type: Number, default: 1200 },
  added: { type: Number, default: 0 },
  paused: Boolean,
  onBreak: Boolean,
  big: Boolean,
  adjustable: Boolean,
  miniature: Boolean
})
defineEmits(['adjust'])
const next = computed(() => props.big ? { small: 1500000, big: 3000000, ante: 3000000 } : { small: 500, big: 1000, ante: 1000 })
</script>
<template>
  <PkStage class="cat-stage" :miniature="miniature">
    <div class="cat-stage-grid" :class="{ 'cat-stage-grid--break': onBreak }">
      <PkEventTitle name="Friday Deepstack" series="Winter League" class="cat-stage-event"/>
      <PkClock class="cat-stage-clock" :title="onBreak ? 'Break' : big ? 'Level 31' : 'Level 7'" v-bind="{ seconds, duration, added, paused, onBreak, adjustable }" @adjust="value => $emit('adjust', value)"/>
      <div v-if="onBreak" class="cat-stage-main cat-stage-return">
        <PkBackAt :at="paused ? null : Date.now() + seconds * 1000"/>
        <PkBlinds :label="big ? 'Level 32 blinds' : 'Level 8 blinds'" v-bind="next"/>
      </div>
      <PkBlinds v-else class="cat-stage-main" v-bind="big ? { small: 1000000, big: 2000000, ante: 2000000 } : { small: 400, big: 800, ante: 800 }"/>
      <div class="cat-stage-side">
        <PkNextLevel v-if="!onBreak" v-bind="next" :minutes="20"/>
        <div class="cat-stage-facts">
          <PkNextBreak :seconds="onBreak ? 7200 : seconds + 2400" :minutes="15"/>
          <PkStat label="Players" value="23" note="of 64"/>
          <PkStat label="Average stack" :value="formatChips(big ? 41739130 : 69565)"/>
          <PkStat label="Prize pool" :value="formatMoney(1280, 'EUR')"/>
        </div>
      </div>
    </div>
  </PkStage>
</template>
<style>
.cat-stage-grid {
  position: absolute; inset: 0; display: grid; grid-template: "event side" auto "clock side" 1fr "main side" auto / minmax(0, 2.55fr) minmax(0, 1fr);
  column-gap: calc(4.5 * var(--pk-u)); row-gap: calc(1.6 * var(--pk-u)); padding: calc(2.6 * var(--pk-u)) calc(4 * var(--pk-u));
}
/* On a break what comes next is the news: it takes the whole width. */
.cat-stage-grid--break { grid-template-areas: "event side" "clock side" "main main"; }
.cat-stage-event { grid-area: event; }
.cat-stage-clock { grid-area: clock; align-self: center; }
.cat-stage-main { grid-area: main; align-self: end; }
.cat-stage-return { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.9fr); gap: calc(4 * var(--pk-u)); }
.cat-stage-side { grid-area: side; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.cat-stage-facts { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(1.1 * var(--pk-u)); }
@container (max-aspect-ratio: 1/1) {
  .cat-stage-grid { grid-template: "event" auto "clock" auto "main" auto "side" auto / minmax(0, 1fr); align-content: space-between; padding: 18px; row-gap: 10px; }
  .cat-stage-return { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .cat-stage-side { gap: 14px; }
  .cat-stage-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; }
}
</style>
