<script setup>
/* Chooses what the screen shows, with the clock in view beside it. Each section is a row that can be dragged, here or on the clock, or moved with the
 * arrow keys from its handle; opened, it shows its options. */
import { computed, nextTick, ref, watch } from 'vue'
import { ChevronDown, GripVertical, RotateCcw, Undo2, X } from '@lucide/vue'
import { PkButton, PkColorField, PkIconButton, PkNumberField, PkSegmented, PkSelect, PkSwitch, PkTabs, PkTextField, PkThemePicker, overridable, overrideGroups, themes } from '@/design-system'
import ClockScreen from './ClockScreen.vue'
import { readPrizes } from './facts.js'
import { fromPreset, inSlot, newSection, place, presets, step, typedIn } from './layout.js'
import { changed, hard, hasLegacy, legacy, look, own, setColour, setLook } from './look.js'
import { inWords, read, slots, types } from './sections.js'
import { useLayout } from './useLayout.js'

const props = defineProps({ game: { type: Object, required: true }, drag: { type: Object, default: null }, /** The sections there was no room for. */ out: { type: Array, default: () => [] } })
const emit = defineEmits(['grab', 'moved', 'close'])
const selected = defineModel('selected', { type: String, default: null })
const { layout, canUndo, undo, setSections, setCore, usePreset, reset } = useLayout()

const tab = ref('layout')
const scroller = ref(null)
const panel = ref(null)
defineExpose({ scroller })

const previews = computed(() => presets.map(preset => ({ ...preset, layout: fromPreset(preset.id, { typed: typedIn(layout.value), core: layout.value.core }) })))
const rows = computed(() => Object.keys(slots).map(slot => ({
  slot, name: slots[slot],
  sections: inSlot(layout.value.sections, slot).map(section => {
    const view = read(section, props.game)
    const about = types[section.type]
    const why = !view ? about.missing ?? 'nothing to show now' : props.out.includes(section.id) ? 'no room for it here' : ''
    return { ...section, about, says: why ? `Not on the screen: ${why}` : inWords(view), missing: Boolean(why) }
  })
})))
const kinds = Object.entries(types).map(([value, { label }]) => ({ value, label }))
const added = ref(0)

const focusOn = async (id, what) => {
  await nextTick()
  const row = panel.value?.querySelector(`[data-section="${id}"]`)
  row?.scrollIntoView({ block: 'nearest' })
  if (what) row?.querySelector(what)?.focus()
}
function add(type, slot) {
  if (!type) return
  // Typed before, and without a section now; a second list of prizes starts as the first.
  const known = types[type].many ? layout.value.typed[type] : typedIn(layout.value)[type]
  const section = newSection(type, slot, known?.[0])
  setSections([...layout.value.sections, section])
  added.value++
  const { fields = [] } = types[type]
  if (fields.some(field => field.typed) && !read(section, props.game)) selected.value = section.id
  focusOn(section.id, '.ed-handle')
}
function remove(id) {
  const list = layout.value.sections
  const near = list[list.findIndex(section => section.id === id) + 1] ?? list.at(-2)
  setSections(list.filter(section => section.id !== id))
  near ? focusOn(near.id, '.ed-remove') : scroller.value.focus()
}
function move(event, id) {
  const by = { ArrowUp: -1, ArrowDown: 1 }[event.key]
  if (!by) return
  event.preventDefault()
  const before = layout.value.sections
  setSections(step(before, id, by))
  if (layout.value.sections !== before) emit('moved', id)
  focusOn(id, '.ed-handle')
}
/** Out of a field first; from anywhere else, out of the editor. */
function escape({ target, defaultPrevented }) {
  if (defaultPrevented) return
  if (target.matches('input, textarea')) (target.closest('.ed-row')?.querySelector('.ed-open') ?? scroller.value).focus()
  else emit('close')
}
const setOption = (id, key, value) => setSections(layout.value.sections.map(section => section.id === id ? { ...section, options: { ...section.options, [key]: value } } : section), `${id} ${key}`)
function changeSlot(id, slot) {
  setSections(place(layout.value.sections, id, slot))
  emit('moved', id)
}
const wrongPrizes = text => {
  const { wrong } = readPrizes(text)
  return wrong.length ? `Cannot read “${wrong[0]}”. One prize a line, in order: 640, 1st 640, or 4-6: 90 for equal ones.` : ''
}
watch(tab, () => scroller.value.scrollTop = 0)
// Pressed on the clock: its options, in sight.
watch(selected, async id => {
  if (!id) return
  tab.value = 'layout'
  await nextTick()
  focusOn(id)
})

const warnings = computed(() => Object.fromEntries(hard.value.items.map(({ key, ratio, min }) => [key, `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1 where it is used. Needs ${min}:1.`])))
const ground = computed(() => look.background?.type === 'solid' ? look.background.value : null)
const theme = computed(() => themes.find(theme => theme.id === look.theme))
</script>
<template>
  <aside ref="panel" class="ed" aria-label="Edit screen" data-keys-off @keydown.esc="escape">
    <header class="ed-head">
      <h2 class="ed-title">Edit screen</h2>
      <PkIconButton :icon="Undo2" label="Undo" :disabled="!canUndo" @click="undo"/>
      <PkButton variant="primary" @click="$emit('close')">Done</PkButton>
    </header>
    <div ref="scroller" class="ed-body" tabindex="-1">
      <PkTabs v-model="tab" label="What to edit" :tabs="[{ value: 'layout', label: 'Sections' }, { value: 'clock', label: 'Clock' }, { value: 'look', label: 'Look' }]">
        <template #layout>
          <section class="ed-group" aria-labelledby="ed-presets">
            <h3 id="ed-presets" class="ed-h">Ready-made</h3>
            <div class="ed-presets">
              <button v-for="preset in previews" :key="preset.id" type="button" class="ed-preset" :aria-pressed="layout.preset === preset.id" @click="usePreset(preset.id)">
                <span class="ed-thumb" aria-hidden="true" inert><ClockScreen miniature :layout="preset.layout" :game="game"/></span>{{ preset.name }}
              </button>
            </div>
          </section>
          <section v-for="{ slot, name, sections } in rows" :key="slot" class="ed-group" :data-slot="slot" :class="{ 'ed-group--target': drag?.slot === slot, 'ed-group--end': drag?.slot === slot && drag.before === null }" :aria-label="name">
            <h3 class="ed-h">{{ name }}</h3>
            <ul class="ed-rows">
              <li v-for="section in sections" :key="section.id" class="ed-row" :data-section="section.id" :class="{ 'ed-row--open': selected === section.id, 'ed-row--dragged': drag?.id === section.id, 'ed-row--before': drag?.before === section.id }">
                <div class="ed-row-line">
                  <button type="button" class="ed-handle" data-handle :aria-label="`Move ${section.about.label}: up and down arrows`" @pointerdown="$emit('grab', $event, section.id)" @keydown="move($event, section.id)"><GripVertical aria-hidden="true"/></button>
                  <button type="button" class="ed-open" :aria-expanded="selected === section.id" @click="selected = selected === section.id ? null : section.id">
                    <component :is="section.about.icon" class="ed-icon" aria-hidden="true"/>
                    <span class="ed-words"><span class="ed-name">{{ section.about.label }}</span><span class="ed-says" :class="{ 'ed-says--none': section.missing }">{{ section.says }}</span></span>
                    <ChevronDown class="ed-chevron" aria-hidden="true"/>
                  </button>
                  <PkIconButton class="ed-remove" :icon="X" :label="`Remove ${section.about.label}`" @click="remove(section.id)"/>
                </div>
                <div v-if="selected === section.id" class="ed-options">
                  <template v-for="field in section.about.fields" :key="field.key">
                    <PkSegmented v-if="field.kind === 'choice'" show-label :label="field.label" :options="Object.entries(field.choices).map(([value, label]) => ({ value, label }))" :model-value="section.options[field.key]" @update:model-value="value => setOption(section.id, field.key, value)"/>
                    <PkNumberField v-else-if="field.kind === 'number'" :label="field.label" :min="field.min" :max="field.max" whole :model-value="section.options[field.key]" @update:model-value="value => (value !== null || field.typed) && setOption(section.id, field.key, value)"/>
                    <PkSwitch v-else-if="field.kind === 'switch'" :label="field.label" :model-value="section.options[field.key]" @update:model-value="value => setOption(section.id, field.key, value)"/>
                    <PkTextField v-else-if="field.kind === 'prizes'" :rows="7" :label="field.label" hint="One a line. 4-6: 90 is the same for three places." :error="wrongPrizes(section.options[field.key])" :model-value="section.options[field.key]" @update:model-value="value => setOption(section.id, field.key, value)"/>
                    <PkTextField v-else :rows="field.kind === 'lines' ? 3 : 0" :maxlength="field.max" :label="field.label" :model-value="section.options[field.key]" @update:model-value="value => setOption(section.id, field.key, value)"/>
                  </template>
                  <PkSegmented show-label label="Place" :options="[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }, { value: 'bottom', label: 'Bottom' }]" :model-value="section.slot" @update:model-value="value => changeSlot(section.id, value)"/>
                </div>
              </li>
            </ul>
            <PkSelect :key="added" class="ed-add" hide-label :label="`Add a section to the ${name.toLowerCase()}`" placeholder="Add a section" :options="kinds" @update:model-value="type => add(type, slot)"/>
          </section>
          <PkButton variant="ghost" :icon="RotateCcw" @click="reset">Back to the first layout</PkButton>
        </template>

        <template #clock>
          <div class="ed-stack">
            <p class="ed-note">The level, the time, the blinds and what comes next are always there, in the same place.</p>
            <PkSwitch label="Tournament name" hint="Across the top" :model-value="layout.core.title" @update:model-value="title => setCore({ title })"/>
            <PkSegmented show-label label="A level over an hour" :options="[{ value: 'minutes', label: '83:22' }, { value: 'hours', label: '1:23:22' }]" :model-value="layout.core.hours ? 'hours' : 'minutes'" @update:model-value="value => setCore({ hours: value === 'hours' })"/>
            <PkSegmented show-label label="Large blinds and stacks" :options="[{ value: 'short', label: '12K, 1.5M' }, { value: 'full', label: 'In full' }]" :model-value="layout.core.short ? 'short' : 'full'" @update:model-value="value => setCore({ short: value === 'short' })"/>
          </div>
        </template>

        <template #look>
          <div class="ed-stack">
            <div><h3 class="ed-h">Theme</h3><PkThemePicker v-model="look.theme"/><p class="ed-note"><strong>{{ theme.name }}.</strong> {{ theme.note }}</p></div>
            <div v-if="hasLegacy || changed" class="ed-line">
              <PkButton v-if="hasLegacy" @click="setLook(legacy)">Bring my colours from today’s clock</PkButton>
              <PkButton v-if="changed" variant="ghost" :icon="RotateCcw" @click="setLook()">Use the theme’s colours</PkButton>
            </div>
            <p v-if="look.background && look.background.type !== 'solid'" class="ed-note">The background is the one brought from today’s clock. A colour here replaces it.</p>
            <PkColorField label="Background" :fallback="own.canvas" :model-value="ground" @update:model-value="value => look.background = value && { type: 'solid', value }"/>
            <details v-for="group in overrideGroups" :key="group" class="ed-details">
              <summary>{{ group === 'New' ? 'Accent and states' : `${group} colours` }}</summary>
              <div class="ed-colours">
                <PkColorField
                  v-for="item in overridable.filter(item => item.group === group)" :key="item.key" :label="item.label" :fallback="own[item.key]" :warning="warnings[item.key]"
                  :model-value="look.overrides[item.key] ?? null" @update:model-value="colour => setColour(item.key, colour)"
                />
              </div>
            </details>
          </div>
        </template>
      </PkTabs>
    </div>
  </aside>
</template>
<style>
.ed { display: flex; flex-direction: column; border-inline-start: 1px solid var(--pk-line); background: var(--pk-surface); color: var(--pk-ink); font: var(--pk-weight-regular) var(--pk-text-md)/1.45 var(--pk-font); }
.ed-head { display: flex; align-items: center; gap: var(--pk-space-2); padding: var(--pk-space-3) var(--pk-space-4) var(--pk-space-1); }
.ed-title { flex: 1; margin: 0; font-size: var(--pk-text-lg); font-weight: var(--pk-weight-bold); }
.ed-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 var(--pk-space-4) var(--pk-space-6); scrollbar-color: var(--pk-line-strong) transparent; outline: 0; }
.ed-body > .pk-tabs > .pk-tabs-list { position: sticky; z-index: 3; top: 0; margin-inline: -4px; padding-inline: 4px; background: var(--pk-surface); }
.ed .pk-tabs-panel { padding-top: var(--pk-space-4); }
.ed-stack { display: grid; gap: var(--pk-space-5); }
.ed-h { margin: 0 0 var(--pk-space-2); font-size: var(--pk-text-md); font-weight: var(--pk-weight-bold); }
.ed-note { margin: var(--pk-space-2) 0 0; color: var(--pk-ink-muted); text-wrap: pretty; }
.ed-stack > .ed-note { margin: 0; }
.ed-line { display: flex; flex-wrap: wrap; gap: var(--pk-space-2); }
.ed-group { margin-bottom: var(--pk-space-5); }

.ed-presets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--pk-space-3); }
.ed-preset { display: grid; gap: 6px; padding: 0; border: 0; border-radius: var(--pk-radius-md); background: none; color: var(--pk-ink-muted); font: var(--pk-weight-medium) var(--pk-text-sm)/1.3 var(--pk-font); text-align: start; cursor: pointer; }
.ed-thumb { display: block; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--pk-radius-md); box-shadow: 0 0 0 1px var(--pk-line-strong); pointer-events: none; }
.ed-preset[aria-pressed="true"] { color: var(--pk-ink); }
.ed-preset[aria-pressed="true"] .ed-thumb { box-shadow: 0 0 0 2.5px var(--pk-accent); }
@media (hover: hover) { .ed-preset:hover { color: var(--pk-ink); } .ed-preset:not([aria-pressed="true"]):hover .ed-thumb { box-shadow: 0 0 0 1.5px var(--pk-ink-muted); } }
.ed-preset:focus-visible { outline: var(--pk-focus-ring); outline-offset: 4px; }

.ed-rows { display: grid; gap: 6px; margin: 0 0 6px; padding: 0; list-style: none; }
.ed-row { position: relative; border-radius: var(--pk-radius-md); background: var(--pk-surface-raised); box-shadow: inset 0 0 0 1px var(--pk-line); }
.ed-row--open { box-shadow: inset 0 0 0 1.5px var(--pk-accent); }
.ed-row--dragged { opacity: .4; }
.ed-row--before::before, .ed-group--end .ed-rows::after { content: ""; height: 4px; border-radius: 2px; background: var(--pk-accent); }
.ed-row--before::before { position: absolute; inset: -5px 0 auto; }
.ed-group--target .ed-add .pk-box { border-color: var(--pk-accent); }
.ed-row-line { display: flex; align-items: center; }
.ed-handle { display: grid; place-items: center; flex: none; align-self: stretch; width: 40px; min-height: 52px; padding: 0; border: 0; border-radius: var(--pk-radius-md); background: none; color: var(--pk-ink-muted); cursor: grab; touch-action: none; }
.ed-handle svg { width: 20px; height: 20px; }
.ed-open { display: flex; flex: 1; align-items: center; gap: var(--pk-space-3); min-width: 0; min-height: 52px; padding: 6px 4px 6px 0; border: 0; border-radius: var(--pk-radius-md); background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.ed-icon { flex: none; width: 20px; height: 20px; color: var(--pk-ink-muted); }
.ed-words { display: grid; flex: 1; min-width: 0; }
.ed-name { font-weight: var(--pk-weight-medium); }
.ed-says { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--pk-text-sm); font-variant-numeric: tabular-nums; color: var(--pk-ink-muted); }
.ed-says--none { color: var(--pk-warning); white-space: normal; }
.ed-chevron { flex: none; width: 18px; height: 18px; color: var(--pk-ink-muted); transition: rotate var(--pk-spring-dur) var(--pk-spring); }
.ed-row--open .ed-chevron { rotate: 180deg; }
@media (hover: hover) { :is(.ed-handle, .ed-open):hover { background: var(--pk-hover); } }
:is(.ed-handle, .ed-open, .ed-details summary):focus-visible { outline: var(--pk-focus-ring); outline-offset: -2px; }
.ed-options { display: grid; gap: var(--pk-space-4); padding: var(--pk-space-2) var(--pk-space-4) var(--pk-space-4); }
.ed-details { border-top: 1px solid var(--pk-line); }
.ed-details summary { padding: 12px 2px; border-radius: var(--pk-radius-sm); font-weight: var(--pk-weight-medium); cursor: pointer; }
.ed-colours { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: var(--pk-space-4); padding-bottom: var(--pk-space-4); }
</style>
