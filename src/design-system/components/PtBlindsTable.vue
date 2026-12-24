<script setup>
/* The structure of a tournament: levels and breaks, in order. Every cell is a field, always; there is no mode to enter. The grip moves a
 * row by dragging, or with the arrow keys while it has the focus. Where there is no width for columns each level takes two lines.
 * It never changes what it is given: v-model gets a new array. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { GripVertical, Trash2 } from '@lucide/vue'
import PtBadge from './PtBadge.vue'
import PtIconButton from './PtIconButton.vue'
import PtNumberField from './PtNumberField.vue'
import { formatChips } from '../clock/format.js'

defineProps({
  /** The index of the level being played (timerStore.levelIndex). */
  current: { type: Number, default: -1 },
  readonly: Boolean
})
/** [{ id, smallBlind, bigBlind, ante, minutes } | { id, break: true, minutes }], as tournamentInfoStore keeps them. */
const levels = defineModel({ type: Array, required: true })
const emit = defineEmits(['remove'])
const root = ref(null)
const dragging = ref(null)
const said = ref('')

const rows = computed(() => {
  let number = 0
  const seen = {}
  // Ids can repeat: the levels the app starts with were all made in the same millisecond.
  return levels.value.map(level => ({ level, number: level.break ? null : ++number, key: `${level.id}-${seen[level.id] = (seen[level.id] ?? 0) + 1}` }))
})
const name = row => row.number ? `Level ${row.number}` : 'Break'
const columns = [['smallBlind', 'Small blind'], ['bigBlind', 'Big blind'], ['ante', 'Ante']]

const set = (index, field, value) => levels.value = levels.value.map((level, i) => i === index ? { ...level, [field]: value ?? 0 } : level)

function move(from, to) {
  if (to < 0 || to >= levels.value.length || from === to) return false
  const next = [...levels.value]
  next.splice(to, 0, ...next.splice(from, 1))
  levels.value = next
  return true
}
async function moveByKey(index, by) {
  const what = name(rows.value[index])
  if (!move(index, index + by)) return
  said.value = `${what} moved to row ${index + by + 1} of ${levels.value.length}`
  await nextTick()
  root.value.querySelectorAll('.pt-blinds-grip')[index + by]?.focus()
}
function remove(index) {
  emit('remove', { level: levels.value[index], index })
  levels.value = levels.value.filter((_, i) => i !== index)
}

function dragStart(event, index) {
  if (event.button) return
  dragging.value = index
  // On the window: the grip itself moves in the document as its row does, and would lose a pointer it had captured.
  window.addEventListener('pointermove', dragMove)
  for (const end of ['pointerup', 'pointercancel']) window.addEventListener(end, dragEnd)
}
function dragEnd() {
  dragging.value = null
  window.removeEventListener('pointermove', dragMove)
  for (const end of ['pointerup', 'pointercancel']) window.removeEventListener(end, dragEnd)
}
onBeforeUnmount(dragEnd)
function dragMove(event) {
  if (dragging.value === null) return
  const boxes = [...root.value.querySelectorAll('.pt-blinds-row')].map(row => row.getBoundingClientRect())
  const [here, up, down] = [boxes[dragging.value], boxes[dragging.value - 1], boxes[dragging.value + 1]]
  if (up && event.clientY < up.top + up.height / 2 && move(dragging.value, dragging.value - 1)) dragging.value--
  else if (down && event.clientY > here.bottom + down.height / 2 && move(dragging.value, dragging.value + 1)) dragging.value++
}
</script>
<template>
  <div ref="root" class="pt-blinds-table">
    <div class="pt-blinds-grid" role="table" aria-label="Blinds structure">
      <div class="pt-blinds-head" role="row">
        <span class="pt-blinds-th" role="columnheader">Level</span>
        <span v-for="[key, title] in columns" :key="key" class="pt-blinds-th pt-blinds-th--number" role="columnheader">{{ title }}</span>
        <span class="pt-blinds-th pt-blinds-th--number" role="columnheader">Minutes</span>
        <span v-if="!readonly" class="pt-blinds-th" role="columnheader"><span class="pt-sr">Remove</span></span>
      </div>
      <div
        v-for="(row, i) in rows" :key="row.key" class="pt-blinds-row" role="row" :aria-current="i === current || undefined"
        :class="{ 'pt-blinds-row--break': row.level.break, 'pt-blinds-row--dragging': dragging === i }"
      >
        <div class="pt-blinds-name" role="rowheader">
          <button
            v-if="!readonly" type="button" class="pt-blinds-grip" :aria-label="`Move ${name(row)}. Arrow up and down`"
            @pointerdown="dragStart($event, i)"
            @keydown.up.prevent="moveByKey(i, -1)" @keydown.down.prevent="moveByKey(i, 1)"
          ><GripVertical aria-hidden="true"/></button>
          <span class="pt-blinds-number">{{ row.number ?? 'Break' }}</span>
          <PtBadge v-if="i === current" tone="accent" solid>Now</PtBadge>
        </div>
        <template v-if="!row.level.break">
          <div v-for="[key, title] in columns" :key="key" class="pt-blinds-cell" role="cell" :data-title="title">
            <span v-if="readonly" class="pt-blinds-text">{{ formatChips(row.level[key]) }}</span>
            <PtNumberField v-else hide-label :label="`${title}, ${name(row)}`" :model-value="row.level[key] ?? 0" :step="100" @update:model-value="value => set(i, key, value)"/>
          </div>
        </template>
        <div class="pt-blinds-cell pt-blinds-cell--minutes" role="cell" data-title="Minutes">
          <span v-if="readonly" class="pt-blinds-text">{{ row.level.minutes }}</span>
          <PtNumberField v-else hide-label :label="`Minutes, ${name(row)}`" :model-value="row.level.minutes" :min="1" @update:model-value="value => set(i, 'minutes', value ?? 1)"/>
        </div>
        <div v-if="!readonly" class="pt-blinds-remove" role="cell"><PtIconButton :icon="Trash2" :label="`Remove ${name(row)}`" size="sm" destructive @click="remove(i)"/></div>
      </div>
    </div>
    <p v-if="!levels.length" class="pt-blinds-empty"><slot name="empty">No levels yet. Add the first one to start the structure.</slot></p>
    <span class="pt-sr" aria-live="polite">{{ said }}</span>
  </div>
</template>
<style>
.pt-blinds-table { container-type: inline-size; min-width: 0; font: var(--pt-weight-regular) var(--pt-text-md)/1.4 var(--pt-font); font-variant-numeric: tabular-nums; color: var(--pt-ink); }
.pt-blinds-head, .pt-blinds-row { display: grid; grid-template-columns: 132px repeat(3, minmax(0, 1fr)) 88px; gap: var(--pt-space-2); align-items: center; padding-inline: var(--pt-space-2); }
.pt-blinds-table:has(.pt-blinds-remove) :is(.pt-blinds-head, .pt-blinds-row) { grid-template-columns: 132px repeat(3, minmax(0, 1fr)) 88px var(--pt-control-sm); }
.pt-blinds-head { padding-block: 0 var(--pt-space-2); color: var(--pt-ink-muted); font-size: var(--pt-text-xs); font-weight: var(--pt-weight-medium); }
.pt-blinds-th--number { padding-inline: var(--pt-space-3); text-align: end; }
.pt-blinds-row { padding-block: 6px; border-top: var(--pt-border) solid var(--pt-line); }
.pt-blinds-row--break { background: color-mix(in srgb, var(--pt-state-break) 10%, transparent); color: var(--pt-state-break); }
.pt-blinds-row--break .pt-blinds-cell--minutes { grid-column: 5; }
.pt-blinds-row[aria-current] { background: var(--pt-accent-tint); }
.pt-blinds-row--dragging { position: relative; z-index: 1; background: var(--pt-surface-raised); box-shadow: var(--pt-shadow-float); }
.pt-blinds-name { display: flex; align-items: center; gap: var(--pt-space-2); min-height: var(--pt-control-md); }
.pt-blinds-number { font-weight: var(--pt-weight-bold); }
.pt-blinds-grip { display: grid; place-items: center; width: 28px; height: 36px; padding: 0; border: 0; border-radius: var(--pt-radius-sm); background: none; color: var(--pt-ink-muted); cursor: grab; touch-action: none; }
.pt-blinds-grip svg { width: 18px; height: 18px; }
.pt-blinds-grip:active { cursor: grabbing; }
@media (hover: hover) { .pt-blinds-grip:hover { background: var(--pt-hover); color: var(--pt-ink); } }
.pt-blinds-grip:focus-visible { outline: var(--pt-focus-ring); outline-offset: 0; }
.pt-blinds-cell input { text-align: end; }
.pt-blinds-text { display: block; padding-inline: var(--pt-space-3); text-align: end; }
.pt-blinds-empty { margin: 0; padding: var(--pt-space-6) var(--pt-space-4); border-top: var(--pt-border) solid var(--pt-line); color: var(--pt-ink-muted); text-align: center; }
@container (max-width: 599px) {
  .pt-blinds-head { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .pt-blinds-table .pt-blinds-row.pt-blinds-row { grid-template-columns: repeat(3, minmax(0, 1fr)); padding-block: var(--pt-space-3); }
  .pt-blinds-row .pt-blinds-name { grid-column: 1; grid-row: 1; align-self: end; }
  .pt-blinds-name + .pt-blinds-cell { grid-column: 1; grid-row: 2; }
  .pt-blinds-row .pt-blinds-remove { grid-column: 3; grid-row: 1; place-self: end; margin-bottom: 3px; }
  .pt-blinds-row .pt-blinds-cell.pt-blinds-cell--minutes { grid-column: 2; grid-row: 1; }
  .pt-blinds-cell::before { content: attr(data-title); display: block; margin-bottom: 3px; font-size: var(--pt-text-xs); color: var(--pt-ink-muted); }
  .pt-blinds-text, .pt-blinds-cell input { padding-inline: 0; text-align: start; }
}
</style>
