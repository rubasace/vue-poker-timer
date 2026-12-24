<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { Download, FolderDown, Paintbrush } from '@lucide/vue'
import {
  PtButton, PtCard, PtColorField, PtFileField, PtSegmented, PtTextField, overridable, overrideGroups, readLegacyExport, readLegacyStorage, useToast
} from '@/design-system'
import { toHex } from '../../theme/color.js'
import DemoStage from '../DemoStage.vue'
import { clearLook, hard, look, setLook } from '../look.js'

const toast = useToast()
const count = ({ overrides, background }) => {
  const colours = Object.keys(overrides).length
  return [colours && `${colours} colour${colours > 1 ? 's' : ''}`, background && 'the background'].filter(Boolean).join(' and ')
}

/* What the theme alone would show, for the fields nobody changed: read off an element that wears it bare. */
const own = ref({})
watch(() => look.theme, async () => {
  await nextTick()
  const holder = document.createElement('div')
  const probe = document.createElement('i')
  holder.dataset.ptTheme = look.theme
  holder.append(probe)
  document.body.append(holder)
  own.value = Object.fromEntries(overridable.map(({ key, token }) => {
    probe.style.color = `var(${token})`
    return [key, toHex(getComputedStyle(probe).color)]
  }))
  holder.remove()
}, { immediate: true })

const set = (key, color) => {
  if (color) look.overrides[key] = color
  else delete look.overrides[key]
}
const warnings = computed(() => Object.fromEntries(hard.value.map(({ key, ratio, min }) => [key, `${ratio.toFixed(1)}:1 on the background. Needs ${min}:1.`])))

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
  if (!count(found)) return toast({ title: 'Nothing to bring over', description: `${from} has only the colours it started with.` })
  const before = { overrides: { ...look.overrides }, background: look.background }
  setLook(found)
  toast({ title: `Brought ${count(found)}`, description: `From ${from}.`, tone: 'positive', action: { label: 'Undo', run: () => setLook(before) } })
}
const bringSaved = () => bring(readLegacyStorage(localStorage), 'the clock in this browser')
const example = () => bring({
  overrides: { clockDigits: '#ffe08a', clockLevel: '#7fd1ff', blindsLabel: '#7fd1ff', statLabel: '#7fd1ff', progress: '#ff7ab8', statePaused: '#8a1f4f', eventName: '#0b5404' },
  background: { type: 'gradient', value: 'linear-gradient(160deg, #1b1033 0%, #0a0a14 100%)' }
}, 'an example, with one colour too dark on purpose')
async function open(file) {
  try {
    const data = JSON.parse(await file.text())
    if (data.look) setLook(data.look)
    else bring(readLegacyExport(data), file.name)
  } catch {
    toast({ title: 'That file could not be read', description: 'Choose a .json exported from the clock.', tone: 'danger' })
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
          <PtButton :icon="FolderDown" @click="bringSaved">Bring my saved colours</PtButton>
          <PtButton :icon="Paintbrush" @click="example">Try an example</PtButton>
          <PtButton :icon="Download" @click="save">Export</PtButton>
          <PtButton variant="ghost" destructive @click="clearLook">Back to the theme</PtButton>
        </div>
        <PtFileField label="A file exported from the clock" accept="application/json,.json" :max-size="8000000" empty="Drop a .json here" @select="open"/>
        <p v-if="hard.length" class="cat-hard" role="status">Hard to read from a distance: {{ hard.map(item => item.label.toLowerCase()).join(', ') }}.</p>
      </div>
      <div class="cat-yours-fields">
        <PtCard title="Background" description="Behind the clock only. Panels keep the theme’s surface.">
          <div class="cat-stack">
            <PtSegmented v-model="type" label="Kind of background" :options="[{ value: 'theme', label: 'Theme' }, { value: 'solid', label: 'Solid' }, { value: 'gradient', label: 'Gradient' }, { value: 'custom', label: 'CSS' }]"/>
            <PtColorField v-if="type === 'solid'" label="Colour" :model-value="value" @update:model-value="color => value = color ?? '#14323a'"/>
            <PtTextField v-else-if="type === 'gradient'" v-model="value" label="Gradient" code/>
            <PtTextField v-else-if="type === 'custom'" v-model="value" label="CSS declarations" :rows="5" code hint="Declarations only, as in today’s settings."/>
          </div>
        </PtCard>
        <PtCard v-for="group in overrideGroups" :key="group" :title="group">
          <div class="cat-fields">
            <PtColorField v-for="item in overridable.filter(o => o.group === group)" :key="item.key" :label="item.label" :fallback="own[item.key]" :warning="warnings[item.key]"
                          :model-value="look.overrides[item.key] ?? null" @update:model-value="color => set(item.key, color)"/>
          </div>
        </PtCard>
      </div>
    </div>
    <details class="cat-details">
      <summary>Where each of today’s settings went</summary>
      <div class="cat-scroll">
        <table class="cat-table">
          <thead><tr><th>Setting today</th><th>Role</th><th>Used by</th></tr></thead>
          <tbody>
            <tr v-for="item in overridable.filter(o => o.legacy)" :key="item.key"><td><code>{{ item.legacy }}</code></td><td><code>{{ item.token }}</code></td><td>{{ item.label }}</td></tr>
            <tr><td><code>backgroundSetting</code></td><td><code>--pt-stage-bg</code></td><td>The stage, on its own layer</td></tr>
            <tr><td>The three sounds</td><td>Not a token</td><td>Stay where they are, set with <code>PtFileField</code></td></tr>
          </tbody>
        </table>
      </div>
    </details>
  </section>
</template>
