<script setup>
/* The pieces together, as an example. The real clock screen is designed apart, with these. */
import { PtBlinds, PtClock, PtEventTitle, PtNextBreak, PtNextLevel, PtStage, PtStat, formatChips, formatMoney } from '@/design-system'

defineProps({
  seconds: { type: Number, default: 1066 },
  duration: { type: Number, default: 1200 },
  paused: Boolean,
  onBreak: Boolean,
  big: Boolean,
  adjustable: Boolean,
  miniature: Boolean
})
defineEmits(['adjust'])
</script>
<template>
  <PtStage class="cat-stage" :miniature="miniature">
    <div class="cat-stage-grid">
      <PtEventTitle name="Friday Deepstack" series="Winter League" class="cat-stage-event"/>
      <PtClock class="cat-stage-clock" :title="onBreak ? 'Break' : big ? 'Level 31' : 'Level 7'" v-bind="{ seconds, duration, paused, onBreak, adjustable }" @adjust="value => $emit('adjust', value)"/>
      <PtBlinds class="cat-stage-blinds" v-bind="big ? { small: 1000000, big: 2000000, ante: 2000000 } : { small: 400, big: 800, ante: 800 }"/>
      <div class="cat-stage-side"><div class="cat-stage-next">
        <PtNextLevel v-bind="big ? { small: 1500000, big: 3000000, ante: 3000000, minutes: 20 } : { small: 500, big: 1000, ante: 1000, minutes: 20 }"/>
        <PtNextBreak :seconds="onBreak ? 7200 : seconds + 2400" :minutes="15"/>
      </div>
      <div class="cat-stage-stats">
        <PtStat label="Players" value="23" note="of 64"/>
        <PtStat label="Average stack" :value="formatChips(big ? 41739130 : 69565)"/>
        <PtStat label="Prize pool" :value="formatMoney(1280, 'EUR')"/>
      </div></div>
    </div>
  </PtStage>
</template>
<style>
.cat-stage-grid {
  position: absolute; inset: 0; display: grid; grid-template: "event side" auto "clock side" 1fr "blinds side" auto / minmax(0, 2.7fr) minmax(0, 1fr);
  column-gap: calc(4.5 * var(--pt-u)); row-gap: calc(1.4 * var(--pt-u)); padding: calc(2.6 * var(--pt-u)) calc(4 * var(--pt-u));
}
.cat-stage-event { grid-area: event; }
.cat-stage-clock { grid-area: clock; align-self: center; }
.cat-stage-blinds { grid-area: blinds; align-self: end; }
.cat-stage-side { grid-area: side; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.cat-stage-next, .cat-stage-stats { display: grid; grid-template-columns: minmax(0, 1fr); gap: calc(1.5 * var(--pt-u)); }
@container (max-aspect-ratio: 1/1) {
  .cat-stage-grid { grid-template: "event" auto "clock" auto "blinds" auto "side" auto / minmax(0, 1fr); align-content: space-between; padding: 18px; row-gap: 10px; }
  .cat-stage-side { gap: 14px; }
  .cat-stage-next, .cat-stage-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .cat-stage-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
