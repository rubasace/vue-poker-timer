<script setup>
/* The screen the room sees: the event, the core, and the slots around it. A slot with nothing to show is not there, and the core takes its
 * room. It is also its own preview: all is measured from the stage, so a thumbnail and the editor's copy are the same picture, smaller. */
import { computed } from 'vue'
import { GripVertical } from '@lucide/vue'
import { PkStage } from '@/design-system'
import ClockCore from './ClockCore.vue'
import SectionView from './SectionView.vue'
import SlotStack from './SlotStack.vue'
import { inSlot } from './layout.js'
import { isWaiting, read, slots, types } from './sections.js'

const props = defineProps({
  layout: { type: Object, required: true },
  game: { type: Object, required: true },
  /** The sections can be pressed and dragged. */
  editable: Boolean,
  selected: { type: String, default: null },
  /** While something is dragged: { id, slot, before }. Every slot opens. */
  drag: { type: Object, default: null },
  miniature: Boolean
})
/** `out`: the sections there was no room for. */
const emit = defineEmits(['grab', 'out'])

const views = computed(() => props.layout.sections.map(section => ({ ...section, view: read(section, props.game) })))
const shown = computed(() => Object.fromEntries(Object.keys(slots).map(slot => [slot, inSlot(views.value, slot).filter(section => section.view)])))
/* A slot is open while the layout has something for it, shown at this moment or not: the clock must not jump when a level brings new data.
 * A section still waiting for somebody to type its facts does not count. */
const open = slot => Boolean(props.drag) || inSlot(views.value, slot).some(section => section.view || !isWaiting(section))
const columns = computed(() => ['left', 'right'].filter(open))
const style = computed(() => ({ '--_columns': [open('left') && 'var(--_side)', 'minmax(0, 1fr)', open('right') && 'var(--_side)'].filter(Boolean).join(' ') }))
const shape = slot => JSON.stringify(shown.value[slot].map(section => [section.id, section.view])).replace(/\d/g, '0')
const outs = {}
function setOut(slot, ids) {
  outs[slot] = ids
  emit('out', Object.values(outs).flat())
}
const mark = section => props.drag && ({ 'is-dragged': props.drag.id === section.id, 'is-before': props.drag.before === section.id })
</script>
<template>
  <PkStage class="screen" :miniature="miniature" :style="style">
    <div class="screen-grid" :class="{ 'screen-grid--bottom': open('bottom'), 'screen-grid--one': columns.length === 1 }">
      <header v-if="layout.core.title && (game.name || game.series)" class="screen-event"><h1 class="screen-name">{{ game.name }}</h1><p v-if="game.series" class="screen-series">{{ game.series }}</p></header>
      <ClockCore class="screen-core" :game="game"/>
      <template v-for="(name, slot) in slots" :key="slot">
        <div v-if="open(slot)" class="screen-slot" :class="[`screen-slot--${slot}`, { 'is-target': drag?.slot === slot, 'is-end': drag?.slot === slot && drag.before === null, 'is-empty': !shown[slot].length }]" :data-slot="editable ? slot : undefined" :data-row="slot === 'bottom' || undefined">
          <SlotStack class="screen-stack" :shape="shape(slot)" :floor="slot === 'bottom' ? .62 : .5" @out="ids => setOut(slot, ids)">
            <div
              v-for="section in shown[slot]" :key="section.id" class="screen-section" :class="[{ 'is-selected': editable && selected === section.id }, mark(section)]"
              :data-id="section.id" :data-section="editable ? section.id : undefined" :title="editable ? `${types[section.type].label}: drag it, or press to change it` : undefined" @pointerdown="editable && $emit('grab', $event, section.id)"
            ><SectionView :view="section.view" :inline="slot === 'bottom'" :align="slot === 'right' ? 'end' : 'start'"/><GripVertical v-if="editable" class="screen-grip" aria-hidden="true"/></div>
            <span v-if="!shown[slot].length" class="screen-empty">{{ name }}</span>
          </SlotStack>
        </div>
      </template>
    </div>
  </PkStage>
</template>
<style>
.screen { container-name: screen; --pk-floor: 0; --_side: calc(20.5 * var(--pk-u)); user-select: none; }
/* --screen-foot is what the director's buttons need at the bottom, as a share of the screen, so a preview keeps it too. */
.screen-grid {
  position: absolute; inset: 0; display: grid; grid-template: max(calc(4.4 * var(--pk-u)), var(--screen-head, 0px)) minmax(0, 1fr) auto / var(--_columns);
  gap: calc(1.6 * var(--pk-u)) calc(3.4 * var(--pk-u)); padding: calc(1.4 * var(--pk-u)) calc(3.4 * var(--pk-u)) max(calc(2.6 * var(--pk-u)), var(--screen-foot, 0px));
}
/* The bottom line stands on that margin too, and steps back while the buttons are there. */
.screen-grid--bottom { padding-bottom: max(calc(2 * var(--pk-u)), calc(var(--screen-foot, 0px) - 7 * var(--pk-u))); }
.screen-event { grid-row: 1; grid-column: 1 / -1; justify-self: center; align-self: center; display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0 .7em; height: 1.2em; overflow: hidden; max-width: 68%; font-size: calc(2.7 * var(--pk-u)); line-height: 1.2; white-space: nowrap; }
.screen-name, .screen-series { min-width: 0; margin: 0; overflow: hidden; text-overflow: ellipsis; font-size: inherit; }
.screen-name { flex: none; max-width: 100%; font-weight: var(--pk-weight-bold); color: var(--pk-event-name); }
/* No room beside the name: it wraps out of sight. */
.screen-series { flex: none; max-width: 100%; font-weight: var(--pk-weight-medium); color: var(--pk-event-series); }
.screen-slot--left { grid-row: 2; grid-column: 1; }
.screen-core { grid-row: 2; }
.screen-slot--right { grid-row: 2; grid-column: -2; }
.screen-slot--bottom { grid-row: 3; grid-column: 1 / -1; }
.screen-slot { position: relative; min-width: 0; min-height: 0; }
.screen-slot:not(.screen-slot--bottom) { container-type: size; }
.screen-slot--left .stack, .screen-slot--right .stack { display: flex; flex-direction: column; gap: .62em; font-size: calc(26cqw * var(--_size, 1)); }
.screen-slot--right .screen-section > :is(.sec-figure, .sec-text), .screen-slot--right .sec-list > .sec-label { text-align: end; }
.screen-slot--bottom { height: calc(6.3 * var(--pk-u)); }
.screen-slot--bottom .stack { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0 1.3em; font-size: calc(3.3 * var(--pk-u) * var(--_size, 1)); line-height: 1.2; }
.screen-slot--bottom .screen-section { max-width: 100%; }
.screen-slot--bottom .sec-figure, .screen-slot--bottom .sec-list, .screen-slot--bottom .sec-rows { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .4em; line-height: 1.2; }
.screen-slot--bottom .sec-rows { gap: 0 1em; }
.screen-slot--bottom .sec-label { font-size: .8em; }
.screen-slot--bottom .sec-text { font-size: 1em; line-height: 1.2; text-align: center; }
.screen-slot--bottom :is(.sec-list, .sec-rows) { justify-content: center; }
.screen-slot--bottom .sec-note { font-size: .8em; }
.screen-slot--bottom .sec-row { padding-block: 0; font-size: 1em; }
.screen-slot--bottom .sec-row--skipped { margin-top: 0; }
.screen-slot--bottom .sec-row--skipped::before { content: "…"; position: static; border: 0; }

.screen-section { position: relative; min-width: 0; }
.screen-section[data-section] { cursor: grab; touch-action: none; }
.screen-section[data-section]::after { content: ""; position: absolute; z-index: 1; inset: -.14em -.2em; border: 1.5px dashed var(--pk-line-strong); border-radius: 6px; }
/* It says that it can be taken, on the side where nothing is written. */
.screen-grip { position: absolute; z-index: 2; top: -.1em; right: -.16em; width: clamp(8px, 1.6 * var(--pk-u), 18px); height: auto; color: var(--pk-ink-muted); }
.screen-slot--right .screen-grip { right: auto; left: -.16em; }
.screen-slot--bottom .screen-grip { top: -11px; right: -11px; border-radius: 4px; background: var(--pk-surface-raised); }
@media (hover: hover) { .screen-section[data-section]:hover::after { border: 2px solid var(--pk-ink-muted); } }
.screen-section.is-selected::after { border: 2px solid var(--pk-accent); }
.screen-section.is-dragged { opacity: .35; }
/* Where it would land. */
.screen-section.is-before::before, .is-end .stack::after { content: ""; background: var(--pk-accent); border-radius: 2px; }
.screen-section.is-before::before { position: absolute; inset: -.36em 0 auto; height: 4px; }
.is-end .stack::after { height: 4px; }
.screen-slot--bottom .screen-section.is-before::before { inset: 0 auto 0 -.7em; width: 4px; height: auto; }
.screen-slot--bottom.is-end .stack::after { align-self: stretch; width: 4px; height: auto; min-height: 1em; }
.screen-slot.is-empty::before { content: ""; position: absolute; inset: 0; border: 2px dashed var(--pk-line-strong); border-radius: 8px; }
.screen-slot.is-target.is-empty::before { border-color: var(--pk-accent); }
.screen-empty { align-self: center; padding: .4em; font-size: .5em; text-align: center; color: var(--pk-ink-muted); }

/* A 4:3 projector has height to spare, not width. */
@container screen (max-aspect-ratio: 3/2) { .screen-grid { --_side: calc(19 * var(--pk-u)); column-gap: calc(2.8 * var(--pk-u)); } }
/* Taller than wide: the columns go under the core, side by side. */
@container screen (max-aspect-ratio: 1/1) {
  .screen-grid {
    grid-template: auto minmax(0, 1fr) auto auto / minmax(0, 1fr) minmax(0, 1fr);
    gap: calc(4 * var(--pk-u)) calc(8 * var(--pk-u)); padding: calc(4 * var(--pk-u)) calc(5 * var(--pk-u)) max(calc(5 * var(--pk-u)), var(--screen-foot, 0px));
  }
  .screen-event { max-width: 100%; font-size: calc(5.4 * var(--pk-u)); }
  .screen-core { grid-column: 1 / -1; }
  .screen-slot--left, .screen-slot--right { grid-row: 3; height: 42cqh; }
  .screen-slot--left { grid-column: 1; }
  .screen-slot--right { grid-column: 2; }
  .screen-grid--one :is(.screen-slot--left, .screen-slot--right) { grid-column: 1 / -1; }
  .screen-slot--bottom { grid-row: 4; height: calc(13 * var(--pk-u)); }
  .screen-slot--bottom .stack { font-size: calc(5 * var(--pk-u) * var(--_size, 1)); }
}
</style>
