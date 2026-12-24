<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { PkSegmented, PkSwitch } from '@/design-system'
import DemoStage from '../DemoStage.vue'

const state = ref('running')
const minutes = ref(20)
const big = ref(false)
const seconds = ref(1066)
const added = ref(0)
const duration = computed(() => minutes.value * 60)
function start() {
  added.value = 0
  seconds.value = state.value === 'urgent' ? 60 : { 5: 217, 20: 1066, 60: 2830, 90: 4268 }[minutes.value]
}
watch([state, minutes], ([now, length], [before, was]) => {
  const playing = [now, before].every(name => name === 'running' || name === 'paused')
  if (!playing || length !== was) start()
})
function adjust(by) {
  seconds.value = Math.max(0, seconds.value + by)
  added.value += by
}

let timer
onMounted(() => timer = setInterval(() => {
  if (state.value !== 'paused') seconds.value = seconds.value > 0 ? seconds.value - 1 : duration.value
}, 1000))
onUnmounted(() => clearInterval(timer))
</script>
<template>
  <section class="cat-section cat-opening">
    <DemoStage v-bind="{ seconds, duration, added, big }" adjustable :paused="state === 'paused'" :on-break="state === 'break'" @adjust="adjust"/>
    <div class="cat-opening-controls">
      <PkSegmented v-model="state" label="State of the clock" :options="[{ value: 'running', label: 'Running' }, { value: 'paused', label: 'Paused' }, { value: 'urgent', label: 'Last minute' }, { value: 'break', label: 'Break' }]"/>
      <PkSegmented v-model="minutes" label="Length of the level" :options="[5, 20, 60, 90].map(value => ({ value, label: `${value} min` }))"/>
      <PkSwitch v-model="big" label="Blinds in millions"/>
    </div>
    <div class="cat-idea">
      <h1 class="cat-h1">A clock made of chips</h1>
      <div class="cat-prose">
        <p>Everyone in the room already knows how to read a poker chip, so the system is built from one.</p>
        <p><strong>From the side, a chip is a minute.</strong> Under the clock are the minutes left, in piles of five, the way a dealer cuts chips to count them. A short level has fewer chips, a long one has more, and from the back of the room you see how much is left before you can read the digits.</p>
        <p><strong>From above, a chip is a theme.</strong> A clay body, a printed inlay, edge spots: the ground, the ink, the accents. Five are built in, and any of their colours can be changed.</p>
        <p><strong>Numbers get narrower before they get smaller.</strong> One typeface, with a width axis. A clock over an hour and blinds in the millions keep their height, which is what carries across a room.</p>
      </div>
    </div>
  </section>
</template>
