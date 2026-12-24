<script setup>
import { computed, reactive, ref } from 'vue'
import { Coffee, Plus, Settings, Smartphone, Trash2, UserMinus } from '@lucide/vue'
import { PkBlindsTable, PkButton, PkCard, PkStat, PkStepper, formatChips, useConfirm, useToast } from '@/design-system'
import SettingsDemo from '../SettingsDemo.vue'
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
const current = ref(4)
const settings = ref(false)
const phone = ref(false)
let next = 100
function add(level) {
  levels.value = [...levels.value, { id: next++, minutes: 20, ...level }]
}
function addLevel() {
  const big = [...levels.value].reverse().find(level => !level.break)?.bigBlind ?? 100
  add({ smallBlind: big, bigBlind: big * 2, ante: big * 2 })
}
function removed({ level, index, current: before }) {
  toast({
    title: level.break ? 'Break removed' : 'Level removed',
    action: { label: 'Undo', run: () => {
      levels.value = levels.value.toSpliced(index, 0, level)
      current.value = index === before ? index : current.value >= index ? current.value + 1 : current.value
    } }
  })
}
async function clear() {
  if (await confirm({ title: 'Clear the structure?', description: `${levels.value.length} levels and breaks are removed.`, action: 'Clear', destructive: true })) levels.value = []
}
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">The director’s desk</h2>
    <p class="cat-lead">The same components doing the two jobs that happen in a hurry: counting players, and fixing the structure.</p>
    <PkCard title="Live actions" class="cat-desk">
      <template #actions><PkButton variant="primary" :icon="UserMinus" :disabled="left <= 1" @click="knockOut">Knock out a player</PkButton></template>
      <div class="cat-desk-figures"><PkStat panel label="Players left" :value="left" :note="`of ${now.entries}`"/><PkStat panel label="Average stack" :value="formatChips(stack)"/><PkStat panel label="Knock-outs" :value="now.out"/></div>
      <div class="cat-steppers"><PkStepper v-model="now.entries" label="Entries" :min="Math.max(1, now.out - now.reentries + 1)"/><PkStepper v-model="now.reentries" label="Re-entries" :max="now.out" :min="Math.max(0, now.out - now.entries + 1)"/><PkStepper v-model="now.addons" label="Add-ons"/></div>
    </PkCard>
    <Specimen name="PkBlindsTable" code="<PkBlindsTable v-model=&quot;levels&quot; v-model:current=&quot;levelIndex&quot; @remove=&quot;offerUndo&quot;/>">
      <template #when>The structure. Every cell is a field. Drag a row by its grip, or focus the grip and use the arrow keys. The level being played stays the one marked, wherever the rows go.</template>
      <PkBlindsTable v-model="levels" v-model:current="current" @remove="removed"/>
      <div class="cat-row"><PkButton variant="tonal" :icon="Plus" @click="addLevel">Add level</PkButton><PkButton :icon="Coffee" @click="add({ break: true, minutes: 15 })">Add break</PkButton><PkButton variant="ghost" destructive :icon="Trash2" :disabled="!levels.length" @click="clear">Clear</PkButton></div>
      <h4 class="cat-h4">Read only</h4>
      <PkBlindsTable v-if="levels.length" :model-value="levels.slice(0, 5)" :current="current" readonly/>
    </Specimen>
    <Specimen name="PkDialog, PkTabs: the settings" code="<PkDialog v-model:open=&quot;open&quot; title=&quot;Settings&quot; size=&quot;lg&quot; tall>…</PkDialog>">
      <template #when>Everything together in one long form. On a phone the dialog is a sheet; the tabs and the buttons stay while the panel scrolls. The settings of the clock itself are not changed by this.</template>
      <div class="cat-row"><PkButton variant="primary" :icon="Settings" @click="settings = true">Open the settings</PkButton><PkButton :icon="Smartphone" :aria-expanded="phone" @click="phone = !phone">{{ phone ? 'Hide the phone' : 'See them on a phone' }}</PkButton></div>
      <iframe v-if="phone" class="cat-phone" src="?settings" title="The settings on a phone"/>
      <SettingsDemo v-model:open="settings"/>
    </Specimen>
  </section>
</template>
