<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { PtBlinds, PtClock, PtClockDigits, PtEventTitle, PtLevelProgress, PtNextBreak, PtNextLevel, PtStage, PtStat, formatChips, formatMoney } from '@/design-system'
import Specimen from '../Specimen.vue'

const states = [
  { title: 'Level 7', seconds: 1066, duration: 1200 },
  { title: 'Level 7', seconds: 1066, duration: 1200, paused: true },
  { title: 'Level 7', seconds: 48, duration: 1200 },
  { title: 'Break', seconds: 642, duration: 900, onBreak: true },
  { title: 'Level 1', seconds: 4268, duration: 5400 },
  { title: 'Level 7', seconds: 0, duration: 1200, paused: true }
]
const fixed = ref(1111)
let timer
onMounted(() => timer = setInterval(() => fixed.value = fixed.value === 1111 ? 1288 : 1111, 1000))
onUnmounted(() => clearInterval(timer))
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">Clock pieces</h2>
    <p class="cat-lead">They take props and know nothing of the stores. Each goes inside a <code>PtStage</code>, which is what they measure themselves by.</p>

    <Specimen name="PtClock" flush code="<PtClock title=&quot;Level 7&quot; :seconds=&quot;1066&quot; :duration=&quot;1200&quot; :paused=&quot;!active&quot; adjustable @adjust=&quot;addSeconds&quot;/>">
      <template #when>The clock whole: title, time and rack. A state is always a word on a plate as well as a colour, always in the same corner. Paused dims the time and covers nothing.</template>
      <div class="cat-clocks"><PtStage v-for="(state, i) in states" :key="i" class="cat-clock-frame"><PtClock class="cat-inset" v-bind="state"/></PtStage></div>
    </Specimen>

    <Specimen name="PtClockDigits" flush code="<PtClockDigits :seconds=&quot;4268&quot; :paused=&quot;false&quot; :on-break=&quot;false&quot; :urgent-at=&quot;60&quot;/>">
      <template #when>The time alone. The first flips between 18:31 and 21:28 to show that nothing around a digit moves. The second can be adjusted: hover it, or reach it with Tab.</template>
      <div class="cat-clocks">
        <PtStage class="cat-clock-frame cat-clock-frame--low"><PtClockDigits class="cat-inset" :seconds="fixed"/></PtStage>
        <PtStage class="cat-clock-frame cat-clock-frame--low"><PtClockDigits class="cat-inset" :seconds="4268" adjustable/></PtStage>
      </div>
    </Specimen>

    <Specimen name="PtLevelProgress" flush code="<PtLevelProgress :seconds=&quot;754&quot; :duration=&quot;1200&quot;/>">
      <template #when>A chip a minute, in fives. Levels of 12, 20 and 45 minutes, and one of 90, where each chip is five.</template>
      <PtStage class="cat-racks"><div class="cat-racks-in"><PtLevelProgress v-for="[s, d] in [[430, 720], [754, 1200], [1990, 2700], [4268, 5400]]" :key="d" :seconds="s" :duration="d"/></div></PtStage>
    </Specimen>

    <Specimen name="PtBlinds" flush code="<PtBlinds :small=&quot;400&quot; :big=&quot;800&quot; :ante=&quot;800&quot;/>">
      <template #when>In full, on one line, at any size. Set <code>compact-from</code> to write 1M from an amount up.</template>
      <PtStage class="cat-blinds-frame"><div class="cat-blinds-in">
        <PtBlinds :small="400" :big="800" :ante="800"/>
        <PtBlinds :small="1000000" :big="2000000" :ante="2000000"/>
        <PtBlinds :small="1000000" :big="2000000" :ante="2000000" :compact-from="1000000"/>
        <PtBlinds :small="25" :big="50"/>
      </div></PtStage>
    </Specimen>

    <Specimen name="PtNextLevel, PtNextBreak, PtStat, PtEventTitle" flush code="<PtNextLevel :small=&quot;500&quot; :big=&quot;1000&quot; :ante=&quot;1000&quot; :minutes=&quot;20&quot;/>
<PtNextBreak :seconds=&quot;3466&quot; :minutes=&quot;15&quot;/>
<PtStat label=&quot;Players&quot; value=&quot;23&quot; note=&quot;of 64&quot;/>">
      <template #when>What a player looks for after the time and the blinds. Smaller, and never under the stage’s smallest size.</template>
      <PtStage class="cat-facts"><div class="cat-facts-in">
        <PtNextLevel :small="500" :big="1000" :ante="1000" :minutes="20"/><PtNextBreak :seconds="3466" :minutes="15"/><PtStat label="Players" value="23" note="of 64"/>
        <PtNextLevel :small="1500000" :big="3000000" :ante="3000000" :minutes="20"/><PtNextBreak/><PtStat label="Prize pool" :value="formatMoney(1250000, 'EUR')"/>
        <PtNextLevel last/><PtStat label="Average stack" :value="formatChips(69565)"/><PtEventTitle name="Friday Deepstack" series="Winter League"/>
      </div></PtStage>
    </Specimen>
  </section>
</template>
