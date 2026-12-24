<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { PtSegmented, PtSwitch } from '@/design-system'
import DemoStage from '../DemoStage.vue'

const state = ref('running')
const long = ref(false)
const big = ref(false)
const seconds = ref(1066)
const duration = computed(() => long.value ? 5400 : state.value === 'break' ? 900 : 1200)
watch([state, long], ([now]) => seconds.value = long.value ? 4268 : now === 'urgent' ? 60 : now === 'break' ? 642 : 1066)

let timer
onMounted(() => timer = setInterval(() => {
  if (state.value !== 'paused') seconds.value = seconds.value > 0 ? seconds.value - 1 : duration.value
}, 1000))
onUnmounted(() => clearInterval(timer))
</script>
<template>
  <section class="cat-section cat-opening">
    <DemoStage v-bind="{ seconds, duration, big }" adjustable :paused="state === 'paused'" :on-break="state === 'break'" @adjust="by => seconds = Math.max(0, seconds + by)"/>
    <div class="cat-opening-controls">
      <PtSegmented v-model="state" label="State of the clock" :options="[{ value: 'running', label: 'Running' }, { value: 'paused', label: 'Paused' }, { value: 'urgent', label: 'Last minute' }, { value: 'break', label: 'Break' }]"/>
      <PtSwitch v-model="long" label="Over an hour"/>
      <PtSwitch v-model="big" label="Blinds in millions"/>
    </div>
    <div class="cat-idea">
      <h1 class="cat-h1">A clock made of chips</h1>
      <div class="cat-prose">
        <p>Everyone in the room already knows how to read a poker chip, so the system is built from one.</p>
        <p><strong>On its edge, a chip is a minute.</strong> The bar under the clock is a rack: one chip for each minute left, cut in fives the way a dealer cuts them to count. From the back of the room you see how much is left before you can read the digits.</p>
        <p><strong>From above, a chip is a theme.</strong> A clay body, a printed inlay, edge spots: the ground, the ink, the accents. Five are built in, and any of their colours can be changed.</p>
        <p><strong>Numbers get narrower before they get smaller.</strong> One typeface, with a width axis. A clock over an hour and blinds in the millions keep their height, which is what carries across a room.</p>
      </div>
    </div>
  </section>
</template>
