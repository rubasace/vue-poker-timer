<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Pause, Play, Plus, RotateCcw, Settings, SkipForward, Trash2, Volume2 } from '@lucide/vue'
import {
  PtBadge, PtButton, PtCard, PtCheckbox, PtColorField, PtDialog, PtFileField, PtIconButton, PtNumberField, PtSegmented, PtSelect, PtSpinner, PtStepper, PtSwitch, PtTabs, PtTextField,
  PtTooltip, useConfirm, useToast
} from '@/design-system'
import { contrast } from '../../theme/color.js'
import Specimen from '../Specimen.vue'
import { look } from '../look.js'

const confirm = useConfirm()
const toast = useToast()
const saving = ref(false)
const save = () => {
  saving.value = true
  setTimeout(() => saving.value = false, 2200)
}
const name = ref('Friday Deepstack')
const fee = ref(25)
const stack = ref(1250000)
const minutes = ref(20)
const entries = ref(64)
const currency = ref('EUR')
const currencies = [['EUR', 'Euro', '€'], ['USD', 'US dollar', '$'], ['GBP', 'British pound', '£'], ['JPY', 'Japanese yen', '¥'], ['AUD', 'Australian dollar', '$']].map(([value, label, hint]) => ({ value, label, hint }))
const parts = ref(['details', 'look'])
const reentry = ref(true)
const addon = ref(false)
const running = ref(false)
const speed = ref('regular')
const tab = ref('details')
const colour = ref('#7fd1ff')
/* A colour too close to this theme's ground, and its real contrast. Pick a better one and the warning goes. */
const faint = ref(null)
const canvas = ref('#000000')
watch(() => look.theme, async theme => {
  faint.value = theme === 'one' ? '#fc9841' : '#7a4a2a'
  await nextTick()
  canvas.value = getComputedStyle(document.documentElement).getPropertyValue('--pt-canvas').trim()
}, { immediate: true })
const faintRatio = computed(() => contrast(faint.value ?? '#f4f3f0', canvas.value) ?? 21)
const sound = ref('two-bells.mp3')
const open = ref(false)
const long = ref(false)

async function restart() {
  if (await confirm({ title: 'Restart the tournament?', description: 'All 64 entries, 41 knock-outs and the time played are cleared. The structure and the settings stay.', action: 'Restart', destructive: true }))
    toast({ title: 'Tournament restarted', tone: 'positive' })
}
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">Controls</h2>
    <p class="cat-lead">For the director: a laptop or a phone, in a hurry, in the same dim room. Everything works with the keyboard, and the focus is always drawn in the ink, which no override can hide.</p>

    <Specimen name="PtButton" code="<PtButton variant=&quot;primary&quot; :icon=&quot;Play&quot;>Start the clock</PtButton>">
      <template #when>One primary for each region: the likeliest next step. Tonal for what repeats, secondary beside a primary and for every Cancel, ghost for quiet helpers, danger only for the press that confirms.</template>
      <div class="cat-row"><PtButton variant="primary" :icon="Play">Start the clock</PtButton><PtButton variant="tonal" :icon="Plus">Add re-entry</PtButton><PtButton>Cancel</PtButton><PtButton variant="ghost">Skip</PtButton><PtButton variant="danger" :icon="Trash2">Clear the structure</PtButton><PtButton variant="ghost" destructive>Clear all</PtButton></div>
      <div class="cat-row"><PtButton size="sm">Small</PtButton><PtButton>Medium</PtButton><PtButton size="lg">Large</PtButton></div>
      <div class="cat-row"><PtButton variant="primary" :loading="saving" @click="save">Press to wait</PtButton><PtButton variant="primary" disabled>Not yet</PtButton><PtButton disabled>Not yet</PtButton><PtButton variant="ghost" disabled>Not yet</PtButton></div>
    </Specimen>

    <Specimen name="PtIconButton, PtTooltip" code="<PtIconButton :icon=&quot;Settings&quot; label=&quot;Settings&quot;/>">
      <template #when>For actions known by their icon. The label is required: it is the name and the tooltip. A tooltip never holds the only copy of something needed.</template>
      <div class="cat-row"><PtIconButton :icon="running ? Pause : Play" :label="running ? 'Pause' : 'Start'" variant="primary" size="lg" round @click="running = !running"/><PtIconButton :icon="SkipForward" label="Next level" variant="secondary" size="lg" round/><PtIconButton :icon="Settings" label="Settings"/><PtIconButton :icon="Volume2" label="Test the sound" variant="tonal"/><PtIconButton :icon="Trash2" label="Remove" size="sm" destructive/><PtIconButton :icon="RotateCcw" label="Undo" disabled/><PtTooltip text="Re-entries close at level 6"><PtButton variant="ghost">Any trigger</PtButton></PtTooltip></div>
    </Specimen>

    <Specimen name="PtTextField, PtNumberField" code="<PtNumberField v-model=&quot;fee&quot; label=&quot;Entry fee&quot; currency=&quot;EUR&quot;/>">
      <template #when>Numbers are formatted when you leave them, and step with the arrow keys. The hint gives way to the error, which says what to do.</template>
      <div class="cat-fields">
        <PtTextField v-model="name" label="Tournament name"/><PtTextField label="Series" placeholder="Winter League" hint="Shown above the clock. Leave it empty to hide it."/>
        <PtNumberField v-model="fee" label="Entry fee" currency="EUR"/><PtNumberField v-model="stack" label="Initial stack" :step="1000"/>
        <PtNumberField v-model="minutes" label="Level length" unit="min" :min="1"/><PtNumberField label="Guaranteed prize" currency="EUR" error="Enter an amount, or 0 for none."/>
        <PtTextField model-value="Friday Deepstack" label="Locked" disabled/><PtNumberField :model-value="10" label="Re-entry fee" currency="EUR" disabled hint="Turn re-entries on to set it."/>
      </div>
    </Specimen>

    <Specimen name="PtStepper" code="<PtStepper v-model=&quot;entries&quot; label=&quot;Entries&quot; :min=&quot;0&quot;/>">
      <template #when>A count changed by one, over and over. Hold a button to go faster. For an amount typed once, use PtNumberField.</template>
      <div class="cat-steppers"><PtStepper v-model="entries" label="Entries"/><PtStepper :model-value="0" label="Knock-outs" hint="The minus stops at zero"/><PtStepper :model-value="12" label="Add-ons" disabled hint="Off in the settings"/></div>
    </Specimen>

    <Specimen name="PtSelect" code="<PtSelect v-model=&quot;currency&quot; label=&quot;Currency&quot; :options=&quot;currencies&quot;/>">
      <template #when>One from a list of five or more. Type to find it. With four or fewer short choices, use PtSegmented.</template>
      <div class="cat-fields"><PtSelect v-model="currency" label="Currency" :options="currencies"/><PtSelect label="Structure" placeholder="Choose a structure" :options="[{ value: 'a', label: 'Turbo' }]" error="Choose a structure to start."/><PtSelect label="Locked" model-value="EUR" :options="currencies" disabled/></div>
    </Specimen>

    <Specimen name="PtCheckbox, PtSwitch" code="<PtSwitch v-model=&quot;reentry&quot; label=&quot;Re-entries&quot;/>">
      <template #when>A checkbox takes effect with its form, or ticks several of a list. A switch takes effect at once. Its thumb is a chip.</template>
      <div class="cat-fields">
        <div class="cat-stack"><PtCheckbox v-model="parts" value="details" label="Tournament details"/><PtCheckbox v-model="parts" value="live" label="Entries and time" hint="Only useful to move a tournament under way"/><PtCheckbox v-model="parts" value="look" label="Look and sounds"/><PtCheckbox indeterminate label="Some of them"/><PtCheckbox label="Not available" disabled/></div>
        <div class="cat-stack"><PtSwitch v-model="reentry" label="Re-entries" hint="Players out can buy in again"/><PtSwitch v-model="addon" label="Add-ons"/><PtSwitch label="Double add-ons" disabled hint="Needs add-ons"/></div>
      </div>
    </Specimen>

    <Specimen name="PtSegmented" code="<PtSegmented v-model=&quot;speed&quot; label=&quot;Speed&quot; :options=&quot;speeds&quot;/>">
      <template #when>Two to four short choices, all worth seeing.</template>
      <div class="cat-fields"><PtSegmented v-model="speed" show-label label="Speed" :options="[{ value: 'regular', label: 'Regular' }, { value: 'turbo', label: 'Turbo' }, { value: 'hyper', label: 'Hyper' }]"/><PtSegmented show-label label="Players at a table" model-value="9" :options="[{ value: '6', label: '6' }, { value: '9', label: '9' }, { value: '10', label: '10', disabled: true }]"/></div>
    </Specimen>

    <Specimen name="PtTabs" code="<PtTabs v-model=&quot;tab&quot; label=&quot;Settings&quot; :tabs=&quot;tabs&quot;><template #details>…</template></PtTabs>">
      <template #when>Parts of one panel that are never needed side by side. The list scrolls when there is no room.</template>
      <PtTabs v-model="tab" label="Settings" :tabs="[{ value: 'details', label: 'Tournament' }, { value: 'structure', label: 'Blinds' }, { value: 'look', label: 'Look' }, { value: 'sounds', label: 'Sounds' }, { value: 'file', label: 'Import and export' }]">
        <template #details>Name, currency, fees and stacks.</template><template #structure>Levels and breaks.</template><template #look>Theme, colours and background.</template><template #sounds>New level, break and last minute.</template><template #file>Take a tournament to another computer.</template>
      </PtTabs>
    </Specimen>

    <Specimen name="PtDialog, useConfirm" code="if (await confirm({ title: 'Restart the tournament?', action: 'Restart', destructive: true })) restart()">
      <template #when>A dialog for a task that needs the screen; a sheet on a phone. A confirm only for what cannot be undone: it starts on Cancel and names the action. What can be undone gets a toast with Undo.</template>
      <div class="cat-row"><PtButton @click="open = true">Open a dialog</PtButton><PtButton @click="long = true">One that scrolls</PtButton><PtButton destructive @click="restart">Restart tournament</PtButton></div>
      <PtDialog v-model:open="open" title="Edit level 7" description="Players see the change at once.">
        <div class="cat-fields"><PtNumberField :model-value="400" label="Small blind" :step="100"/><PtNumberField :model-value="800" label="Big blind" :step="100"/><PtNumberField v-model="minutes" label="Length" unit="min"/><PtSelect v-model="currency" label="Currency" :options="currencies"/></div>
        <template #footer="{ close }"><PtButton @click="close">Cancel</PtButton><PtButton variant="primary" @click="close">Save level</PtButton></template>
      </PtDialog>
      <PtDialog v-model:open="long" title="House rules" size="sm"><p v-for="n in 14" :key="n">{{ n }}. The head stays, the foot stays, and only this part scrolls.</p><template #footer="{ close }"><PtButton variant="primary" @click="close">Understood</PtButton></template></PtDialog>
    </Specimen>

    <Specimen name="useToast" code="toast({ title: 'Player knocked out', action: { label: 'Undo', run: undo } })">
      <template #when>Says it was done, without taking the focus. F8 goes to it. Hovering holds the time.</template>
      <div class="cat-row"><PtButton @click="toast({ title: 'Player knocked out', description: '22 left.', action: { label: 'Undo', run: () => toast({ title: 'Back in', tone: 'positive' }) } })">With Undo</PtButton><PtButton @click="toast({ title: 'Structure saved', tone: 'positive' })">Done</PtButton><PtButton @click="toast({ title: 'Sound is off in this browser', description: 'Press the clock once to allow it.', tone: 'warning' })">Take care</PtButton><PtButton @click="toast({ title: 'That file could not be read', description: 'Choose a .json exported from the clock.', tone: 'danger' })">Went wrong</PtButton></div>
    </Specimen>

    <Specimen name="PtColorField, PtFileField" code="<PtColorField v-model=&quot;override&quot; label=&quot;Digits&quot; :fallback=&quot;themeColour&quot;/>
<PtFileField label=&quot;New level&quot; :file-name=&quot;name&quot; accept=&quot;audio/*&quot; playable @select=&quot;setSound&quot;/>">
      <template #when>A colour over the theme’s, with the way back. A file, chosen or dropped, with what went wrong in words.</template>
      <div class="cat-fields">
        <PtColorField v-model="colour" label="Digits" fallback="#f4f3f0"/><PtColorField v-model="faint" label="Level" fallback="#f4f3f0" :warning="faintRatio < 3 ? `${(Math.floor(faintRatio * 10) / 10).toFixed(1)}:1 on the background. Needs 3:1.` : undefined"/>
        <PtFileField label="New level sound" accept="audio/*" :max-size="1000000" playable :file-name="sound" empty="No sound" @select="file => sound = file.name" @clear="sound = ''" @play="toast({ title: 'The app plays it here' })"/><PtFileField label="Last minute sound" accept="audio/*" :max-size="1000000" empty="No sound"/>
      </div>
    </Specimen>

    <Specimen name="PtCard, PtBadge, PtSpinner" code="<PtBadge tone=&quot;positive&quot;>Open</PtBadge>">
      <template #when>A card holds a group, never another card. A badge is a state in a word. The spinner is the edge of a chip, turning.</template>
      <PtCard title="Re-entries" description="Until the end of level 6"><template #actions><PtBadge tone="positive">Open</PtBadge></template>12 so far, €300 in the pool.</PtCard>
      <div class="cat-row"><PtBadge>Off</PtBadge><PtBadge tone="accent">Changed</PtBadge><PtBadge tone="positive">Open</PtBadge><PtBadge tone="warning">Last level</PtBadge><PtBadge tone="danger">Closed</PtBadge><PtBadge tone="accent" solid>Now</PtBadge><PtSpinner label="Loading"/></div>
    </Specimen>
  </section>
</template>
