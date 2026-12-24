<script setup>
import { computed, reactive, ref } from 'vue'
import { Coffee, Plus, Trash2, UserMinus } from '@lucide/vue'
import { PtBlindsTable, PtButton, PtCard, PtStat, PtStepper, formatChips, useConfirm, useToast } from '@/design-system'
import Specimen from '../Specimen.vue'

const confirm = useConfirm()
const toast = useToast()
const now = reactive({ entries: 64, out: 41, reentries: 12, addons: 18 })
const left = computed(() => now.entries + now.reentries - now.out)
const stack = computed(() => Math.round(((now.entries + now.reentries) * 25000 + now.addons * 10000) / left.value))
function knockOut() {
  now.out++
  toast({ title: 'Player knocked out', description: `${left.value} left.`, action: { label: 'Undo', run: () => now.out-- } })
}

const start = [[100, 200], [200, 400], [300, 600], null, [400, 800], [500, 1000], [1000000, 2000000]]
const levels = ref(start.map((blinds, id) => blinds ? { id, smallBlind: blinds[0], bigBlind: blinds[1], ante: blinds[1], minutes: 20 } : { id, break: true, minutes: 15 }))
let next = 100
function add(level) {
  levels.value = [...levels.value, { id: next++, minutes: 20, ...level }]
}
function addLevel() {
  const big = [...levels.value].reverse().find(level => !level.break)?.bigBlind ?? 100
  add({ smallBlind: big, bigBlind: big * 2, ante: big * 2 })
}
function removed({ level, index }) {
  toast({ title: level.break ? 'Break removed' : 'Level removed', action: { label: 'Undo', run: () => levels.value = levels.value.toSpliced(index, 0, level) } })
}
async function clear() {
  if (await confirm({ title: 'Clear the structure?', description: `${levels.value.length} levels and breaks are removed.`, action: 'Clear', destructive: true })) levels.value = []
}
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">The director’s desk</h2>
    <p class="cat-lead">The same components doing the two jobs that happen in a hurry: counting players, and fixing the structure.</p>
    <PtCard title="Live actions" class="cat-desk">
      <template #actions><PtButton variant="primary" :icon="UserMinus" :disabled="left <= 1" @click="knockOut">Knock out a player</PtButton></template>
      <div class="cat-desk-figures"><PtStat panel label="Players left" :value="left" :note="`of ${now.entries}`"/><PtStat panel label="Average stack" :value="formatChips(stack)"/><PtStat panel label="Knock-outs" :value="now.out"/></div>
      <div class="cat-steppers"><PtStepper v-model="now.entries" label="Entries" :min="Math.max(1, now.out - now.reentries + 1)"/><PtStepper v-model="now.reentries" label="Re-entries" :max="now.out" :min="Math.max(0, now.out - now.entries + 1)"/><PtStepper v-model="now.addons" label="Add-ons"/></div>
    </PtCard>
    <Specimen name="PtBlindsTable" code="<PtBlindsTable v-model=&quot;levels&quot; :current=&quot;levelIndex&quot; @remove=&quot;offerUndo&quot;/>">
      <template #when>The structure. Every cell is a field. Drag a row by its grip, or focus the grip and use the arrow keys.</template>
      <PtBlindsTable v-model="levels" :current="4" @remove="removed"/>
      <div class="cat-row"><PtButton variant="tonal" :icon="Plus" @click="addLevel">Add level</PtButton><PtButton :icon="Coffee" @click="add({ break: true, minutes: 15 })">Add break</PtButton><PtButton variant="ghost" destructive :icon="Trash2" :disabled="!levels.length" @click="clear">Clear</PtButton></div>
      <h4 class="cat-h4">Read only</h4>
      <PtBlindsTable :model-value="levels.slice(0, 5)" :current="4" readonly/>
    </Specimen>
  </section>
</template>
