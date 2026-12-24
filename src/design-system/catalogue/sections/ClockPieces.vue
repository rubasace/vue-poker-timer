<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { PkBlinds, PkButton, PkClock, PkClockControls, PkClockDigits, PkEventTitle, PkLevelProgress, PkNextBreak, PkNextLevel, PkStage, PkStat, formatChips, formatMoney } from '@/design-system'
import DemoStage from '../DemoStage.vue'
import Specimen from '../Specimen.vue'

const states = [
  { title: 'Level 7', seconds: 1066, duration: 1200 },
  { title: 'Level 7', seconds: 1066, duration: 1200, paused: true },
  { title: 'Level 7', seconds: 48, duration: 1200 },
  { title: 'Break', seconds: 642, duration: 900, onBreak: true },
  { title: 'Level 1', seconds: 4268, duration: 5400 },
  { title: 'Break', seconds: 48, duration: 900, onBreak: true }
]
const racks = [['5 minutes', 217, 300], ['20 minutes', 754, 1200], ['60 minutes', 2830, 3600], ['90 minutes', 4268, 5400]]
const hour = reactive({ seconds: 2830, added: 0 })
const live = reactive({ level: 7, seconds: 754, added: 0, paused: true })
function go(by) {
  Object.assign(live, { level: live.level + by, seconds: 1200, added: 0 })
}
function adjust(by) {
  live.seconds = Math.max(0, live.seconds + by)
  live.added += by
}
const fixed = ref(1111)
let timer
onMounted(() => timer = setInterval(() => {
  fixed.value = fixed.value === 1111 ? 1288 : 1111
  if (!live.paused && live.seconds) live.seconds--
}, 1000))
onUnmounted(() => clearInterval(timer))
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">Clock pieces</h2>
    <p class="cat-lead">They take props and know nothing of the stores. Each goes inside a <code>PkStage</code>, which is what they measure themselves by.</p>

    <Specimen name="PkClock" flush code="<PkClock title=&quot;Level 7&quot; :seconds=&quot;1066&quot; :duration=&quot;1200&quot; :paused=&quot;!active&quot; adjustable @adjust=&quot;addSeconds&quot;/>">
      <template #when>The clock whole: title, time and rack. A state is always a word on a plate as well as a colour, always in the same corner. Paused dims the time and covers nothing.</template>
      <div class="cat-clocks"><PkStage v-for="(state, i) in states" :key="i" class="cat-clock-frame"><PkClock class="cat-inset" v-bind="state"/></PkStage></div>
    </Specimen>

    <Specimen name="PkClockDigits" flush code="<PkClockDigits :seconds=&quot;4268&quot; :paused=&quot;false&quot; :on-break=&quot;false&quot; :urgent-at=&quot;60&quot;/>">
      <template #when>The time alone. The first flips between 18:31 and 21:28 to show that nothing around a digit moves. The second can be adjusted: hover it, or reach it with Tab. Without <code>hours</code> a long level reads 83:22. With <code>steady</code> the digits keep their colour, for a screen that shows the state around them.</template>
      <div class="cat-clocks">
        <PkStage class="cat-clock-frame cat-clock-frame--low"><PkClockDigits class="cat-inset" :seconds="fixed"/></PkStage>
        <PkStage class="cat-clock-frame cat-clock-frame--low"><PkClockDigits class="cat-inset" :seconds="4268" adjustable/></PkStage>
        <PkStage class="cat-clock-frame cat-clock-frame--low"><PkClockDigits class="cat-inset" :seconds="5002" :hours="false"/></PkStage>
        <PkStage class="cat-clock-frame cat-clock-frame--low"><PkClockDigits class="cat-inset" :seconds="48" steady/></PkStage>
      </div>
    </Specimen>

    <Specimen name="PkLevelProgress" flush code="<PkLevelProgress :seconds=&quot;754&quot; :duration=&quot;1200&quot; :added=&quot;0&quot;/>">
      <template #when>A chip a minute, in piles of five, and always the same chip: a short level has fewer. Over an hour a chip is five minutes, and it says so. That comes from the planned length, so adding time adds chips and leaves the rest as they were.</template>
      <PkStage class="cat-racks"><dl class="cat-racks-in"><div v-for="[name, seconds, duration] in racks" :key="name"><dt class="cat-rack-of">{{ name }}</dt><dd class="cat-rack-is"><PkLevelProgress v-bind="{ seconds, duration }"/></dd></div>
        <div><dt class="cat-rack-of">60 minutes{{ hour.added ? `, and ${hour.added / 60} more` : ', to add time to' }}</dt><dd class="cat-rack-is"><PkLevelProgress :duration="3600" v-bind="hour"/></dd></div></dl></PkStage>
      <div class="cat-row cat-under"><PkButton @click="hour.seconds += 60; hour.added += 60">Add a minute</PkButton><PkButton variant="ghost" :disabled="!hour.added" @click="Object.assign(hour, { seconds: 2830, added: 0 })">Back to 60</PkButton></div>
    </Specimen>

    <Specimen name="PkClockControls" flush code="<PkClockControls :paused=&quot;!active&quot; :can-previous=&quot;levelIndex > 0&quot; @toggle=&quot;toggle&quot; @previous=&quot;previous&quot; @next=&quot;next&quot; @adjust=&quot;addSeconds&quot;/>">
      <template #when>What the director does to the clock: start and stop, change level, give or take a minute. On a panel of its own, so it reads over any background. This one drives the clock above it.</template>
      <PkStage class="cat-clock-frame cat-clock-frame--controls"><PkClock class="cat-inset" :title="`Level ${live.level}`" :duration="1200" v-bind="{ seconds: live.seconds, added: live.added, paused: live.paused }"/></PkStage>
      <div class="cat-row cat-under cat-under--center"><PkClockControls :paused="live.paused" :can-previous="live.level > 1" :can-reduce="live.seconds >= 60" @toggle="live.paused = !live.paused" @previous="go(-1)" @next="go(1)" @adjust="adjust"/></div>
    </Specimen>

    <Specimen name="PkBackAt, a break" flush code="<PkBackAt :at=&quot;paused ? null : Date.now() + seconds * 1000&quot;/>
<PkBlinds label=&quot;Level 8 blinds&quot; :small=&quot;500&quot; :big=&quot;1000&quot; :ante=&quot;1000&quot;/>">
      <template #when>The break screen. Nobody is playing the current blinds, so they go: the time to be back and the blinds that wait take their place, as large. While the clock is paused nobody knows the time, and it says so.</template>
      <div class="cat-clocks cat-clocks--one"><DemoStage on-break :seconds="642" :duration="900"/></div>
      <div class="cat-clocks cat-under"><DemoStage miniature on-break paused :seconds="642" :duration="900"/><DemoStage miniature on-break big :seconds="48" :duration="900"/></div>
    </Specimen>

    <Specimen name="PkBlinds" flush code="<PkBlinds :small=&quot;400&quot; :big=&quot;800&quot; :ante=&quot;800&quot;/>">
      <template #when>In full, on one line, at any size. Set <code>compact-from</code> to write 1M from an amount up; blinds are never rounded. With <code>inline</code> there are no labels above and the ante stays attached, for right under the clock.</template>
      <PkStage class="cat-blinds-frame"><div class="cat-blinds-in">
        <PkBlinds :small="400" :big="800" :ante="800"/>
        <PkBlinds :small="1000000" :big="2000000" :ante="2000000"/>
        <PkBlinds :small="1000000" :big="2000000" :ante="2000000" :compact-from="1000000"/>
        <PkBlinds :small="25" :big="50"/>
        <PkBlinds inline align="start" :small="600" :big="1200" :ante="1200"/>
      </div></PkStage>
    </Specimen>

    <Specimen name="PkNextLevel, PkNextBreak, PkStat, PkEventTitle" flush code="<PkNextLevel :small=&quot;500&quot; :big=&quot;1000&quot; :ante=&quot;1000&quot; :minutes=&quot;20&quot;/>
<PkNextBreak :seconds=&quot;3466&quot; :minutes=&quot;15&quot;/>
<PkStat label=&quot;Players&quot; value=&quot;23&quot; note=&quot;of 64&quot;/>">
      <template #when>What a player looks for after the time and the blinds. The next level leads; the rest are smaller, and never under the stage’s smallest size.</template>
      <PkStage class="cat-facts"><div class="cat-facts-in">
        <PkNextLevel :small="500" :big="1000" :ante="1000" :minutes="20"/><PkNextBreak :seconds="3466" :minutes="15"/><PkStat label="Players" value="23" note="of 64"/>
        <PkNextLevel :small="1500000" :big="3000000" :ante="3000000" :minutes="20"/><PkNextBreak/><PkStat label="Prize pool" :value="formatMoney(1250000, 'EUR')"/>
        <PkNextLevel last/><PkStat label="Average stack" :value="formatChips(69565)"/><PkEventTitle name="Friday Deepstack" series="Winter League"/>
      </div></PkStage>
    </Specimen>
  </section>
</template>
