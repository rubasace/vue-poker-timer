<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Pause, Play, Plus, RotateCcw, Settings, SkipForward, Trash2, Volume2 } from '@lucide/vue'
import {
  PkBadge, PkButton, PkCard, PkCheckbox, PkColorField, PkDialog, PkFileField, PkIconButton, PkNumberField, PkSegmented, PkSelect, PkSpinner, PkStepper, PkSwitch, PkTabs, PkTextField, PkThemePicker,
  PkTooltip, useConfirm, useToast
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
  canvas.value = getComputedStyle(document.documentElement).getPropertyValue('--pk-canvas').trim()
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

    <Specimen name="PkButton" code="<PkButton variant=&quot;primary&quot; :icon=&quot;Play&quot;>Start the clock</PkButton>">
      <template #when>One primary for each region: the likeliest next step. Tonal for what repeats, secondary beside a primary and for every Cancel, ghost for quiet helpers, danger only for the press that confirms.</template>
      <div class="cat-row"><PkButton variant="primary" :icon="Play">Start the clock</PkButton><PkButton variant="tonal" :icon="Plus">Add re-entry</PkButton><PkButton>Cancel</PkButton><PkButton variant="ghost">Skip</PkButton><PkButton variant="danger" :icon="Trash2">Clear the structure</PkButton><PkButton variant="ghost" destructive>Clear all</PkButton></div>
      <div class="cat-row"><PkButton size="sm">Small</PkButton><PkButton>Medium</PkButton><PkButton size="lg">Large</PkButton></div>
      <div class="cat-row"><PkButton variant="primary" :loading="saving" @click="save">Press to wait</PkButton><PkButton variant="primary" disabled>Not yet</PkButton><PkButton disabled>Not yet</PkButton><PkButton variant="ghost" disabled>Not yet</PkButton></div>
    </Specimen>

    <Specimen name="PkIconButton, PkTooltip" code="<PkIconButton :icon=&quot;Settings&quot; label=&quot;Settings&quot;/>">
      <template #when>For actions known by their icon. The label is required: it is the name and the tooltip. A tooltip never holds the only copy of something needed.</template>
      <div class="cat-row"><PkIconButton :icon="running ? Pause : Play" :label="running ? 'Pause' : 'Start'" variant="primary" size="lg" round @click="running = !running"/><PkIconButton :icon="SkipForward" label="Next level" variant="secondary" size="lg" round/><PkIconButton :icon="Settings" label="Settings"/><PkIconButton :icon="Volume2" label="Test the sound" variant="tonal"/><PkIconButton :icon="Trash2" label="Remove" size="sm" destructive/><PkIconButton :icon="RotateCcw" label="Undo" disabled/><PkTooltip text="Re-entries close at level 6"><PkButton variant="ghost">Any trigger</PkButton></PkTooltip></div>
    </Specimen>

    <Specimen name="PkTextField, PkNumberField" code="<PkNumberField v-model=&quot;fee&quot; label=&quot;Entry fee&quot; currency=&quot;EUR&quot;/>">
      <template #when>Numbers are formatted when you leave them, and step with the arrow keys. The hint gives way to the error, which says what to do.</template>
      <div class="cat-fields">
        <PkTextField v-model="name" label="Tournament name"/><PkTextField label="Series" placeholder="Winter League" hint="Shown above the clock. Leave it empty to hide it."/>
        <PkNumberField v-model="fee" label="Entry fee" currency="EUR"/><PkNumberField v-model="stack" whole label="Initial stack" :step="1000"/>
        <PkNumberField v-model="minutes" whole label="Level length" unit="min" :min="1"/><PkNumberField label="Guaranteed prize" currency="EUR" error="Enter an amount, or 0 for none."/>
        <PkTextField model-value="Friday Deepstack" label="Locked" disabled/><PkNumberField :model-value="10" label="Re-entry fee" currency="EUR" disabled hint="Turn re-entries on to set it."/>
      </div>
    </Specimen>

    <Specimen name="PkStepper" code="<PkStepper v-model=&quot;entries&quot; label=&quot;Entries&quot; :min=&quot;0&quot;/>">
      <template #when>A count changed by one, over and over. Hold a button to go faster. For an amount typed once, use PkNumberField.</template>
      <div class="cat-steppers"><PkStepper v-model="entries" label="Entries"/><PkStepper :model-value="0" label="Knock-outs" hint="The minus stops at zero"/><PkStepper :model-value="12" label="Add-ons" disabled hint="Off in the settings"/></div>
    </Specimen>

    <Specimen name="PkSelect" code="<PkSelect v-model=&quot;currency&quot; label=&quot;Currency&quot; :options=&quot;currencies&quot;/>">
      <template #when>One from a list of five or more. Type to find it. With four or fewer short choices, use PkSegmented.</template>
      <div class="cat-fields"><PkSelect v-model="currency" label="Currency" :options="currencies"/><PkSelect label="Structure" placeholder="Choose a structure" :options="[{ value: 'a', label: 'Turbo' }]" error="Choose a structure to start."/><PkSelect label="Locked" model-value="EUR" :options="currencies" disabled/></div>
    </Specimen>

    <Specimen name="PkCheckbox, PkSwitch" code="<PkSwitch v-model=&quot;reentry&quot; label=&quot;Re-entries&quot;/>">
      <template #when>A checkbox takes effect with its form, or ticks several of a list. A switch takes effect at once. Its thumb is a chip.</template>
      <div class="cat-fields">
        <div class="cat-stack"><PkCheckbox v-model="parts" value="details" label="Tournament details"/><PkCheckbox v-model="parts" value="live" label="Entries and time" hint="Only useful to move a tournament under way"/><PkCheckbox v-model="parts" value="look" label="Look and sounds"/><PkCheckbox indeterminate label="Some of them"/><PkCheckbox label="Not available" disabled/></div>
        <div class="cat-stack"><PkSwitch v-model="reentry" label="Re-entries" hint="Players out can buy in again"/><PkSwitch v-model="addon" label="Add-ons"/><PkSwitch label="Double add-ons" disabled hint="Needs add-ons"/></div>
      </div>
    </Specimen>

    <Specimen name="PkSegmented" code="<PkSegmented v-model=&quot;speed&quot; label=&quot;Speed&quot; :options=&quot;speeds&quot;/>">
      <template #when>Two to four short choices, all worth seeing.</template>
      <div class="cat-fields"><PkSegmented v-model="speed" show-label label="Speed" :options="[{ value: 'regular', label: 'Regular' }, { value: 'turbo', label: 'Turbo' }, { value: 'hyper', label: 'Hyper' }]"/><PkSegmented show-label label="Players at a table" model-value="9" :options="[{ value: '6', label: '6' }, { value: '9', label: '9' }, { value: '10', label: '10', disabled: true }]"/></div>
    </Specimen>

    <Specimen name="PkThemePicker" code="<PkThemePicker v-model=&quot;look.theme&quot;/>">
      <template #when>The themes, as the chips they are. Arrow keys go through them. This one changes the whole page.</template>
      <PkThemePicker v-model="look.theme"/>
    </Specimen>

    <Specimen name="PkTabs" code="<PkTabs v-model=&quot;tab&quot; label=&quot;Settings&quot; :tabs=&quot;tabs&quot;><template #details>…</template></PkTabs>">
      <template #when>Parts of one panel that are never needed side by side. The list scrolls when there is no room.</template>
      <PkTabs v-model="tab" label="Settings" :tabs="[{ value: 'details', label: 'Tournament' }, { value: 'structure', label: 'Blinds' }, { value: 'look', label: 'Look' }, { value: 'sounds', label: 'Sounds' }, { value: 'file', label: 'Import and export' }]">
        <template #details>Name, currency, fees and stacks.</template><template #structure>Levels and breaks.</template><template #look>Theme, colours and background.</template><template #sounds>New level, break and last minute.</template><template #file>Take a tournament to another computer.</template>
      </PkTabs>
    </Specimen>

    <Specimen name="PkDialog, useConfirm" code="if (await confirm({ title: 'Restart the tournament?', action: 'Restart', destructive: true })) restart()">
      <template #when>A dialog for a task that needs the screen; a sheet on a phone. A confirm only for what cannot be undone: it starts on Cancel and names the action. What can be undone gets a toast with Undo.</template>
      <div class="cat-row"><PkButton @click="open = true">Open a dialog</PkButton><PkButton @click="long = true">One that scrolls</PkButton><PkButton destructive @click="restart">Restart tournament</PkButton></div>
      <PkDialog v-model:open="open" title="Edit level 7" description="Players see the change at once.">
        <div class="cat-fields"><PkNumberField :model-value="400" whole label="Small blind" :step="100"/><PkNumberField :model-value="800" whole label="Big blind" :step="100"/><PkNumberField v-model="minutes" whole label="Length" unit="min"/><PkSelect v-model="currency" label="Currency" :options="currencies"/></div>
        <template #footer="{ close }"><PkButton @click="close">Cancel</PkButton><PkButton variant="primary" @click="close">Save level</PkButton></template>
      </PkDialog>
      <PkDialog v-model:open="long" title="House rules" size="sm"><p v-for="n in 14" :key="n">{{ n }}. The head stays, the foot stays, and only this part scrolls.</p><template #footer="{ close }"><PkButton variant="primary" @click="close">Understood</PkButton></template></PkDialog>
    </Specimen>

    <Specimen name="useToast" code="toast({ title: 'Player knocked out', action: { label: 'Undo', run: undo } })">
      <template #when>Says it was done, without taking the focus. F8 goes to it. Hovering holds the time.</template>
      <div class="cat-row"><PkButton @click="toast({ title: 'Player knocked out', description: '22 left.', action: { label: 'Undo', run: () => toast({ title: 'Back in', tone: 'positive' }) } })">With Undo</PkButton><PkButton @click="toast({ title: 'Structure saved', tone: 'positive' })">Done</PkButton><PkButton @click="toast({ title: 'Sound is off in this browser', description: 'Press the clock once to allow it.', tone: 'warning' })">Take care</PkButton><PkButton @click="toast({ title: 'That file could not be read', description: 'Choose a .json exported from the clock.', tone: 'danger' })">Went wrong</PkButton></div>
    </Specimen>

    <Specimen name="PkColorField, PkFileField" code="<PkColorField v-model=&quot;override&quot; label=&quot;Digits&quot; :fallback=&quot;themeColour&quot;/>
<PkFileField label=&quot;New level&quot; :file-name=&quot;name&quot; accept=&quot;audio/*&quot; playable @select=&quot;setSound&quot;/>">
      <template #when>A colour over the theme’s, with the way back. A file, chosen or dropped, with what went wrong in words.</template>
      <div class="cat-fields">
        <PkColorField v-model="colour" label="Digits" fallback="#f4f3f0"/><PkColorField v-model="faint" label="Level" fallback="#f4f3f0" :warning="faintRatio < 3 ? `${(Math.floor(faintRatio * 10) / 10).toFixed(1)}:1 on the background. Needs 3:1.` : undefined"/>
        <PkFileField label="New level sound" accept="audio/*" :max-size="1000000" playable :file-name="sound" empty="No sound" @select="file => sound = file.name" @clear="sound = ''" @play="toast({ title: 'The app plays it here' })"/><PkFileField label="Last minute sound" accept="audio/*" :max-size="1000000" empty="No sound"/>
      </div>
    </Specimen>

    <Specimen name="PkCard, PkBadge, PkSpinner" code="<PkBadge tone=&quot;positive&quot;>Open</PkBadge>">
      <template #when>A card holds a group, never another card. A badge is a state in a word. The spinner is the edge of a chip, turning.</template>
      <PkCard title="Re-entries" description="Until the end of level 6"><template #actions><PkBadge tone="positive">Open</PkBadge></template>12 so far, €300 in the pool.</PkCard>
      <div class="cat-row"><PkBadge>Off</PkBadge><PkBadge tone="accent">Changed</PkBadge><PkBadge tone="positive">Open</PkBadge><PkBadge tone="warning">Last level</PkBadge><PkBadge tone="danger">Closed</PkBadge><PkBadge tone="accent" solid>Now</PkBadge><PkSpinner label="Loading"/></div>
    </Specimen>
  </section>
</template>
