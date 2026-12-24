<script setup>
/* The settings of the clock, whole, made with these components: an example of a long form in tabs. It works on a copy, and nothing changes until
 * Save. The real dialog is designed apart; no field here touches the app. */
import { computed, reactive, ref, toRaw, toRef, watch } from 'vue'
import { Coffee, Download, Plus } from '@lucide/vue'
import {
  PkBlindsTable, PkButton, PkCheckbox, PkColorField, PkDialog, PkFileField, PkNumberField, PkSelect, PkSwitch, PkTabs, PkTextField, overridable, useLevelUndo, useToast
} from '@/design-system'
import ThemeRack from './ThemeRack.vue'
import { look, ownColors } from './look.js'

const open = defineModel('open', { type: Boolean, default: false })
const toast = useToast()
const tab = ref('details')
const tabs = [['details', 'Tournament'], ['blinds', 'Blinds'], ['look', 'Look'], ['sounds', 'Sounds'], ['files', 'Import and export']].map(([value, label]) => ({ value, label }))
const currencies = [['EUR', 'Euro', '€'], ['USD', 'US dollar', '$'], ['GBP', 'British pound', '£'], ['JPY', 'Japanese yen', '¥'], ['AUD', 'Australian dollar', '$']].map(([value, label, hint]) => ({ value, label, hint }))

const blinds = [100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1600, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 15000, 20000, 25000, 30000, 40000]
const levels = blinds.flatMap((small, i) => [
  { id: `level-${i}`, smallBlind: small, bigBlind: small * 2, ante: small * 2, minutes: 20 }, ...i % 6 === 5 ? [{ id: `break-${i}`, break: true, minutes: 15 }] : []
])
const saved = {
  series: 'Winter League', name: 'Friday Deepstack', currency: 'EUR', fee: 25, rake: 2.5, stack: 25000, guaranteed: 1000, reentry: true, reentryFee: 25, addon: true, addonFee: 10, addonStack: 10000,
  levels, current: 7, sounds: { level: 'two-bells.mp3', break: '', minute: 'knock.wav' }, parts: ['details', 'blinds', 'look']
}
const draft = reactive({})
const worn = reactive({ theme: look.theme, overrides: {} })
const own = computed(() => ownColors(worn.theme))
watch(open, now => {
  if (!now) return
  Object.assign(draft, structuredClone(toRaw(saved)))
  Object.assign(worn, { theme: look.theme, overrides: { ...look.overrides } })
}, { immediate: true })
const wrong = computed(() => draft.name?.trim() ? '' : 'Give the tournament a name.')
let made = 0
function add(level) {
  const last = [...draft.levels].reverse().find(item => !item.break)?.bigBlind ?? 100
  draft.levels = [...draft.levels, { id: `new-${++made}`, ...level ?? { smallBlind: last, bigBlind: last * 2, ante: last * 2, minutes: 20 } }]
}
const offerUndo = useLevelUndo(toRef(draft, 'levels'), toRef(draft, 'current'), { while: open })
const setColor = (key, color) => color ? worn.overrides[key] = color : delete worn.overrides[key]
function save(close) {
  if (wrong.value) return tab.value = 'details'
  Object.assign(saved, structuredClone(toRaw({ ...draft, levels: draft.levels.map(toRaw), sounds: toRaw(draft.sounds), parts: [...draft.parts] })))
  Object.assign(look, { theme: worn.theme, overrides: { ...worn.overrides } })
  close()
  toast({ title: 'Settings saved', tone: 'positive' })
}
</script>
<template>
  <PkDialog v-model:open="open" title="Settings" size="lg" tall>
    <PkTabs v-model="tab" label="Settings" :tabs="tabs">
      <template #details>
        <div class="cat-form">
          <div class="cat-fields">
            <PkTextField v-model="draft.name" label="Tournament name" :error="wrong"/>
            <PkTextField v-model="draft.series" label="Series" hint="Shown above the clock. Leave it empty to hide it."/>
            <PkSelect v-model="draft.currency" label="Currency" :options="currencies"/>
          </div>
          <div class="cat-fields">
            <PkNumberField v-model="draft.fee" label="Entry fee" :currency="draft.currency"/>
            <PkNumberField v-model="draft.rake" label="Of which, for the house" :currency="draft.currency"/>
            <PkNumberField v-model="draft.stack" whole label="Initial stack" :step="1000"/>
            <PkNumberField v-model="draft.guaranteed" label="Guaranteed prize" :currency="draft.currency" :step="50"/>
          </div>
          <PkSwitch v-model="draft.reentry" label="Re-entries" hint="Players out can buy in again"/>
          <div v-if="draft.reentry" class="cat-fields"><PkNumberField v-model="draft.reentryFee" label="Re-entry fee" :currency="draft.currency"/></div>
          <PkSwitch v-model="draft.addon" label="Add-ons" hint="One extra purchase of chips"/>
          <div v-if="draft.addon" class="cat-fields"><PkNumberField v-model="draft.addonFee" label="Add-on fee" :currency="draft.currency"/><PkNumberField v-model="draft.addonStack" whole label="Add-on chips" :step="1000"/></div>
        </div>
      </template>
      <template #blinds>
        <PkBlindsTable v-model="draft.levels" v-model:current="draft.current" @remove="offerUndo"/>
        <div class="cat-row cat-form-actions"><PkButton variant="tonal" :icon="Plus" @click="add()">Add level</PkButton><PkButton :icon="Coffee" @click="add({ break: true, minutes: 15 })">Add break</PkButton></div>
      </template>
      <template #look>
        <div class="cat-form">
          <div class="cat-stack"><h3 class="cat-h4">Theme</h3><ThemeRack v-model="worn.theme"/></div>
          <div class="cat-fields">
            <PkColorField v-for="item in overridable" :key="item.key" :label="item.label" :fallback="own[item.key]" :model-value="worn.overrides[item.key] ?? null" @update:model-value="color => setColor(item.key, color)"/>
          </div>
        </div>
      </template>
      <template #sounds>
        <div class="cat-form">
          <PkFileField v-for="[key, label] in [['level', 'New level'], ['break', 'Break'], ['minute', 'Last minute']]" :key="key" :label="label" :file-name="draft.sounds[key]" empty="No sound" accept="audio/*" :max-size="2000000" playable
                       @select="file => draft.sounds[key] = file.name" @clear="draft.sounds[key] = ''"/>
        </div>
      </template>
      <template #files>
        <div class="cat-form">
          <PkFileField label="Import" empty="Drop a .json here" accept="application/json,.json"/>
          <div class="cat-stack">
            <h3 class="cat-h4">Export</h3>
            <PkCheckbox v-model="draft.parts" value="details" label="Tournament details"/><PkCheckbox v-model="draft.parts" value="blinds" label="Blinds structure"/><PkCheckbox v-model="draft.parts" value="look" label="Look and sounds"/>
            <div><PkButton :icon="Download" :disabled="!draft.parts.length">Export</PkButton></div>
          </div>
        </div>
      </template>
    </PkTabs>
    <template #footer="{ close }"><PkButton @click="close">Cancel</PkButton><PkButton variant="primary" @click="save(close)">Save</PkButton></template>
  </PkDialog>
</template>
<style>
.cat-form { display: grid; gap: var(--pk-space-5); }
.cat-form-actions { margin-top: var(--pk-space-4); }
.cat-phone { display: block; width: 390px; max-width: 100%; height: 760px; margin-top: var(--pk-space-5); border: 1px solid var(--pk-line-strong); border-radius: 28px; }
</style>
