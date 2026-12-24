<script setup>
/* The new clock screen, as a page of its own: the screen, the director's buttons over its margins, the editor beside it. */
import { computed, nextTick, onBeforeMount, ref, shallowRef } from 'vue'
import { onKeyStroke, useFullscreen, useMediaQuery, useWindowSize } from '@vueuse/core'
import { Maximize, Minimize, Move, SlidersHorizontal } from '@lucide/vue'
import { PkButton, PkIconButton } from '@/design-system'
import { useClockSounds } from '@/composables/useClockSounds.js'
import ClockScreen from './ClockScreen.vue'
import ConceptTools from './ConceptTools.vue'
import DirectorDock from './DirectorDock.vue'
import LayoutEditor from './LayoutEditor.vue'
import { moments } from './demo.js'
import { inSlot, place } from './layout.js'
import { slots, types } from './sections.js'
import { useAwake } from './useAwake.js'
import { useDragSections } from './useDragSections.js'
import { useGame } from './useGame.js'
import { useLayout } from './useLayout.js'
import { useMoments } from './useMoments.js'
import { useShortcuts } from './useShortcuts.js'
import './look.js'

const { layout, setSections, setSamplePrizes } = useLayout()
const game = useGame(computed(() => layout.value.core))
const { go, begin, shown } = useMoments(setSamplePrizes)
const shortcutsOff = useShortcuts()
useClockSounds()
onBeforeMount(begin)

const { awake, settled } = useAwake()
const focused = ref(false)
const tools = ref(false)
const editing = ref(false)
const present = computed(() => awake.value || focused.value || tools.value || editing.value)
const { isFullscreen, isSupported: canFill, toggle: fill } = useFullscreen()

/* On a phone held upright the buttons have their own room above and below; everywhere else they stand on the screen's margins, which it keeps
 * free: as shares of its height, so that its copy in the editor is the same picture. */
const handheld = useMediaQuery('(max-width: 760px) and (orientation: portrait)')
const { width, height } = useWindowSize()
const screen = computed(() => handheld.value
  ? { '--screen-ratio': width.value / Math.max(200, height.value - 190) }
  : { '--screen-ratio': width.value / height.value, '--screen-head': `${5000 / height.value}cqh`, '--screen-foot': `${8200 / height.value}cqh` })

const editor = ref(null)
const edit = ref(null)
const selected = shallowRef(null)
const announced = ref('')
const out = shallowRef([])
const scroller = computed(() => editor.value?.scroller)
const { drag, grab } = useDragSections({
  scroller,
  press: id => selected.value = selected.value === id ? null : id,
  drop(id, slot, before) {
    setSections(place(layout.value.sections, id, slot, before))
    say(id)
  }
})
function say(id) {
  const { type, slot } = layout.value.sections.find(section => section.id === id)
  const list = inSlot(layout.value.sections, slot)
  announced.value = `${types[type].label}: ${list.findIndex(section => section.id === id) + 1} of ${list.length} in the ${slots[slot].toLowerCase()}`
}
async function openEditor(open) {
  const keys = document.activeElement?.matches(':focus-visible')
  editing.value = open
  selected.value = null
  await nextTick()
  if (open) keys && scroller.value.focus()
  else keys ? edit.value?.$el.focus() : document.activeElement?.blur()
}
/* A press of the mouse leaves no focus behind, so the space bar goes on being the clock's. */
const letGo = event => event.detail && document.activeElement?.blur()
const focusIn = event => focused.value = event.target.matches(':focus-visible')

onKeyStroke(event => /^[1-9]$/.test(event.key), event => {
  const moment = moments[event.key - 1]
  if (moment && !shortcutsOff()) go(moment.id)
})
</script>
<template>
  <div class="page" :class="{ 'page--editing': editing, 'page--present': present, 'page--settled': settled || editing || focused }" :style="screen">
    <main class="page-view"><div class="page-frame"><ClockScreen :layout="layout" :game="game" :editable="editing" :selected="selected" :drag="drag" @grab="grab" @out="ids => out = ids"/></div></main>
    <div class="page-top page-buttons" @focusin="focusIn" @focusout="focused = false" @click="letGo">
      <ConceptTools v-model:open="tools" :shown="shown.id" @go="id => { tools = false; go(id) }"/>
      <p v-if="editing" class="page-hint"><Move aria-hidden="true"/>Drag a section on the clock to move it, press it to change it</p>
      <div class="page-top-end">
        <PkButton v-if="!editing" ref="edit" :icon="SlidersHorizontal" @click="openEditor(true)">Edit screen</PkButton>
        <PkIconButton v-if="canFill && !editing" :icon="isFullscreen ? Minimize : Maximize" :label="isFullscreen ? 'Leave full screen' : 'Full screen'" variant="secondary" @click="fill"/>
      </div>
    </div>
    <DirectorDock class="page-dock page-buttons" @focusin="focusIn" @focusout="focused = false" @click="letGo"/>
    <LayoutEditor v-if="editing" ref="editor" v-model:selected="selected" class="page-editor" :game="game" :drag="drag" :out="out" @grab="grab" @moved="say" @close="openEditor(false)"/>
    <span v-if="drag" class="page-ghost" :style="{ translate: `${drag.x + 14}px ${drag.y + 10}px` }" aria-hidden="true">{{ types[layout.sections.find(section => section.id === drag.id).type].label }}</span>
    <span class="pk-sr" role="status">{{ announced }}</span>
  </div>
</template>
<style>
html, body { margin: 0; height: 100%; overflow: hidden; background: var(--pk-canvas); -webkit-text-size-adjust: 100%; }
#app { height: 100%; }
::selection { background: var(--pk-accent); color: var(--pk-on-accent); }
.page { position: relative; height: 100dvh; overflow: hidden; background: var(--pk-canvas); color: var(--pk-ink); font-family: var(--pk-font); accent-color: var(--pk-accent); }
.page-view, .page-frame { position: absolute; inset: 0; }
.page-buttons { position: absolute; z-index: 5; opacity: 0; pointer-events: none; transition: opacity var(--pk-dur-enter) var(--pk-ease); }
.page--present .page-buttons { opacity: 1; }
.page--present.page--settled .page-buttons > * { pointer-events: auto; }
.page-top { inset: 6px 8px auto; display: flex; gap: var(--pk-space-3); justify-content: space-between; }
.page-top-end { display: flex; gap: var(--pk-space-2); }
.page-hint { display: flex; align-items: center; gap: var(--pk-space-2); margin: 0; font-size: var(--pk-text-sm); line-height: 1.3; color: var(--pk-ink); }
.page-hint svg { flex: none; width: 18px; height: 18px; color: var(--pk-accent); }
.page-dock { inset: auto 8px 6px; }
/* While the buttons are there, what is written on their margin steps back. */
.page--present:not(.page--editing) .screen-slot--bottom { opacity: 0; }
.screen-slot--bottom { transition: opacity var(--pk-dur-enter) var(--pk-ease); }
.page-ghost { position: fixed; z-index: var(--pk-z-tooltip); top: 0; left: 0; padding: 8px 12px; border-radius: var(--pk-radius-md); background: var(--pk-accent); color: var(--pk-on-accent); font-weight: var(--pk-weight-medium); box-shadow: var(--pk-shadow-float); pointer-events: none; }

/* Editing: the same picture, as big as fits beside the panel. */
.page--editing { display: grid; grid-template: "top editor" auto "view editor" minmax(0, 1fr) "dock editor" auto / minmax(0, 1fr) clamp(320px, 30vw, 460px); background: var(--pk-surface-sunken); }
.page--editing > :is(.page-view, .page-top, .page-dock) { position: relative; inset: auto; }
.page--editing > .page-top { grid-area: top; padding: 10px 14px 0; }
.page--editing > .page-dock { grid-area: dock; flex-wrap: wrap; padding: 0 10px 12px; }
.page--editing > .page-view { grid-area: view; container-type: size; }
.page--editing .page-frame { inset: 0; margin: auto; width: min(100cqw - 28px, (100cqh - 28px) * var(--screen-ratio)); height: auto; aspect-ratio: var(--screen-ratio); }
.page--editing .page-frame .pk-stage { border-radius: var(--pk-radius-md); box-shadow: 0 0 0 1px var(--pk-line); }
.page-editor { grid-area: editor; min-height: 0; }
@media (max-height: 560px) and (orientation: landscape) { .page--editing > .page-dock { display: none; } }

@media (max-width: 760px) and (orientation: portrait) {
  .page { display: grid; grid-template: "top" auto "view" minmax(0, 1fr) "dock" auto / minmax(0, 1fr); padding-bottom: env(safe-area-inset-bottom); }
  .page > :is(.page-view, .page-top, .page-dock) { position: relative; inset: auto; opacity: 1; }
  .page > .page-buttons > * { pointer-events: auto; }
  .page > .page-top { grid-area: top; padding: 6px 8px; }
  .page > .page-view { grid-area: view; }
  .page > .page-dock { grid-area: dock; padding: 0 8px 8px; }
  .page--present:not(.page--editing) .screen-slot--bottom { opacity: 1; }
  .page--editing { grid-template: "top" auto "view" 40dvh "editor" minmax(0, 1fr) / minmax(0, 1fr); }
  .page--editing > .page-dock { display: none; }
}
</style>
