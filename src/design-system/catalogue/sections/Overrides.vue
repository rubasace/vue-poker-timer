<script setup>
import { computed, reactive } from 'vue'
import { Download, FolderDown, Paintbrush } from '@lucide/vue'
import {
  PkButton, PkCard, PkColorField, PkFileField, PkSegmented, PkTextField, overridable, overrideGroups, readLegacyExport, readLegacyStorage, useToast
} from '@/design-system'
import DemoStage from '../DemoStage.vue'
import { clearLook, hard, look, own, wear } from '../look.js'
import { readLook } from '../readLook.js'

const toast = useToast()
const count = ({ overrides, background }) => {
  const colours = Object.keys(overrides).length
  return [colours && `${colours} colour${colours > 1 ? 's' : ''}`, background && 'the background'].filter(Boolean).join(' and ')
}

const set = (key, color) => {
  if (color) look.overrides[key] = color
  else delete look.overrides[key]
}
const warnings = computed(() => Object.fromEntries(hard.value.items.map(({ key, ratio, min, on }) => [key, `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1 on the ${on === 'panels' ? 'panels' : 'background'}. Needs ${min}:1.`])))

const starts = reactive({
  solid: '#14323a',
  gradient: 'radial-gradient(circle at 30% 20%, #2b3a55 0%, #11151f 70%)',
  custom: 'background-color: #161a12;\nbackground-image: repeating-linear-gradient(45deg, #ffffff08 0 2px, transparent 2px 14px);'
})
const type = computed({
  get: () => look.background?.type ?? 'theme',
  set: kind => look.background = kind === 'theme' ? null : { type: kind, value: starts[kind] }
})
const value = computed({
  get: () => look.background?.value ?? '',
  set: text => {
    starts[type.value] = text
    look.background = { type: type.value, value: text }
  }
})

function bring(found, from) {
  if (!count(found)) return toast({ title: 'Nothing to bring over', description: `Nobody changed the colours in ${from}, so the look stays as it is.` })
  // A file exported today has the background and no colours: the ones here stay.
  const { background, overrides } = found
  wear(Object.keys(overrides).length ? { overrides, background } : { background }, { title: `Brought ${count(found)}`, description: `From ${from}.`, tone: 'positive' })
}
const bringSaved = () => bring(readLegacyStorage(localStorage), 'the clock in this browser')
const example = () => bring({
  overrides: { clockDigits: '#ffe08a', clockLevel: '#7fd1ff', blindsLabel: '#7fd1ff', statLabel: '#7fd1ff', progress: '#ff7ab8', statePaused: '#8a1f4f', eventName: '#0b5404' },
  background: { type: 'gradient', value: 'linear-gradient(160deg, #1b1033 0%, #0a0a14 100%)' }
}, 'an example, with one colour too dark on purpose')
async function open(file) {
  try {
    const data = JSON.parse(await file.text())
    if (!('look' in data)) return bring(readLegacyExport(data), file.name)
    const found = readLook(data.look)
    if (!Object.keys(found).length) throw new Error('No look in it')
    wear(found, { title: 'Look brought over', description: `From ${file.name}.`, tone: 'positive' })
  } catch {
    toast({ title: 'That file could not be read', description: 'Choose a .json exported from the clock or from here.', tone: 'danger' })
  }
}
function save() {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ look }, null, 2)], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: 'poker-clock-look.json' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">Make it yours</h2>
    <p class="cat-lead">Today’s fourteen colours and the background, each on its role, plus three new ones. Change one and the whole page follows. What nobody changes keeps coming from the theme, so switching themes still works.</p>
    <div class="cat-yours">
      <div class="cat-yours-preview">
        <DemoStage miniature :seconds="754"/>
        <div class="cat-row">
          <PkButton :icon="FolderDown" @click="bringSaved">Bring my saved colours</PkButton>
          <PkButton :icon="Paintbrush" @click="example">Try an example</PkButton>
          <PkButton :icon="Download" @click="save">Export</PkButton>
          <PkButton variant="ghost" destructive @click="clearLook">Use the theme’s colours</PkButton>
        </div>
        <PkFileField label="A file exported from the clock" accept="application/json,.json" :max-size="8000000" empty="Drop a .json here" @select="open"/>
        <p v-if="hard.items.length" class="cat-hard" role="status">Hard to read: {{ [...new Set(hard.items.map(item => item.label.toLowerCase()))].join(', ') }}.</p>
        <p v-if="hard.unsure" class="cat-hard" role="status">There is an image in the background, so nobody can tell from here how well the clock reads over it. Look at it from the back of the room.</p>
      </div>
      <div class="cat-yours-fields">
        <PkCard title="Background" description="Behind the clock only. Panels keep the theme’s surface.">
          <div class="cat-stack">
            <PkSegmented v-model="type" label="Kind of background" :options="[{ value: 'theme', label: 'Theme' }, { value: 'solid', label: 'Solid' }, { value: 'gradient', label: 'Gradient' }, { value: 'custom', label: 'CSS' }]"/>
            <PkColorField v-if="type === 'solid'" label="Colour" :model-value="value" @update:model-value="color => value = color ?? '#14323a'"/>
            <PkTextField v-else-if="type === 'gradient'" v-model="value" label="Gradient" code/>
            <PkTextField v-else-if="type === 'custom'" v-model="value" label="CSS declarations" :rows="5" code hint="Declarations only, as in today’s settings."/>
          </div>
        </PkCard>
        <PkCard v-for="group in overrideGroups" :key="group" :title="group">
          <div class="cat-fields">
            <PkColorField v-for="item in overridable.filter(o => o.group === group)" :key="item.key" :label="item.label" :fallback="own[item.key]" :warning="warnings[item.key]"
                          :model-value="look.overrides[item.key] ?? null" @update:model-value="color => set(item.key, color)"/>
          </div>
        </PkCard>
      </div>
    </div>
    <details class="cat-details">
      <summary>Where each of today’s settings went</summary>
      <div class="cat-scroll">
        <table class="cat-table">
          <thead><tr><th>Setting today</th><th>Role</th><th>Used by</th></tr></thead>
          <tbody>
            <tr v-for="item in overridable.filter(o => o.legacy)" :key="item.key"><td><code>{{ item.legacy }}</code></td><td><code>{{ item.token }}</code></td><td>{{ item.label }}</td></tr>
            <tr><td><code>backgroundSetting</code></td><td><code>--pk-stage-bg</code></td><td>The stage, on its own layer</td></tr>
            <tr><td>The three sounds</td><td>Not a token</td><td>Stay where they are, set with <code>PkFileField</code></td></tr>
          </tbody>
        </table>
      </div>
    </details>
  </section>
</template>
