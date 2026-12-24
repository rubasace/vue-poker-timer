<script setup>
/* The structure of a tournament: levels and breaks, in order. Every cell is a field, always; there is no mode to enter. The grip moves a
 * row by dragging, or with the arrow keys while it has the focus. Where there is no width for columns each level takes two lines.
 * It never changes what it is given: v-model gets a new array. With v-model:current the level being played stays the same one when rows move
 * or go around it. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { GripVertical, Trash2 } from '@lucide/vue'
import PkBadge from './PkBadge.vue'
import PkIconButton from './PkIconButton.vue'
import PkNumberField from './PkNumberField.vue'
import { changed } from './removals.js'
import { formatChips } from '../clock/format.js'

defineProps({ readonly: Boolean })
/** [{ id, smallBlind, bigBlind, ante, minutes } | { id, break: true, minutes }], as tournamentInfoStore keeps them. */
const levels = defineModel({ type: Array, required: true })
/** The index of the level being played (timerStore.levelIndex). If that very row is removed, the one that takes its place becomes it. */
const current = defineModel('current', { type: Number, default: -1 })
/** { level, index, current }: what went, from where, and what `current` was, before it goes. useLevelUndo takes it and offers the Undo. */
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

const set = (index, field, value) => levels.value = levels.value.map((level, i) => i === index ? changed(level, { [field]: value ?? 0 }) : level)

function move(from, to) {
  if (to < 0 || to >= levels.value.length || from === to) return false
  const next = [...levels.value]
  next.splice(to, 0, ...next.splice(from, 1))
  levels.value = next
  const now = current.value
  if (now === from) current.value = to
  else if (from < now && to >= now) current.value = now - 1
  else if (from > now && to <= now) current.value = now + 1
  return true
}
async function moveByKey(index, by) {
  const what = name(rows.value[index])
  if (!move(index, index + by)) return
  said.value = `${what} moved to row ${index + by + 1} of ${levels.value.length}`
  await nextTick()
  root.value.querySelectorAll('.pk-blinds-grip')[index + by]?.focus()
}
async function remove(index) {
  const now = current.value
  const last = levels.value.length - 1
  emit('remove', { level: levels.value[index], index, current: now })
  said.value = `${name(rows.value[index])} removed`
  levels.value = levels.value.filter((_, i) => i !== index)
  if (index < now || (index === now && index === last)) current.value = now - 1
  await nextTick()
  // The button pressed is gone: the focus goes to the one of the row in its place, or to the table.
  const buttons = root.value?.querySelectorAll('.pk-blinds-remove button') ?? []
  ;(buttons[Math.min(index, buttons.length - 1)] ?? root.value)?.focus()
}

/* Dragging. The pointer is followed on the window: the grip itself moves in the document as its row does, and would lose a pointer it had
 * captured. Near the top or bottom of what scrolls (a dialog, the page) it scrolls, faster the nearer to the edge. */
let pointer = 0
let scroller = null
let frame = 0
let settling = false
function dragStart(event, index) {
  if (event.button) return
  dragging.value = index
  pointer = event.clientY
  scroller = root.value.parentElement
  while (scroller && !(/auto|scroll/.test(getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight)) scroller = scroller.parentElement
  scroller ??= document.scrollingElement
  window.addEventListener('pointermove', dragMove)
  for (const end of ['pointerup', 'pointercancel']) window.addEventListener(end, dragEnd)
  frame = requestAnimationFrame(dragScroll)
}
function dragEnd() {
  dragging.value = null
  cancelAnimationFrame(frame)
  window.removeEventListener('pointermove', dragMove)
  for (const end of ['pointerup', 'pointercancel']) window.removeEventListener(end, dragEnd)
}
onBeforeUnmount(dragEnd)
function dragMove(event) {
  pointer = event.clientY
  place()
}
function dragScroll() {
  const page = scroller === document.scrollingElement
  const { top, bottom } = page ? { top: 0, bottom: innerHeight } : scroller.getBoundingClientRect()
  const edge = 56
  const by = pointer < top + edge ? Math.max(-1, (pointer - top - edge) / edge) : pointer > bottom - edge ? Math.min(1, (pointer - bottom + edge) / edge) : 0
  if (by) {
    scroller.scrollBy({ top: by * 18, behavior: 'instant' })
    place()
  }
  frame = requestAnimationFrame(dragScroll)
}
async function place() {
  if (dragging.value === null || settling) return
  const boxes = [...root.value.querySelectorAll('.pk-blinds-row')].map(row => row.getBoundingClientRect())
  const middle = i => boxes[i].top + boxes[i].height / 2
  const from = dragging.value
  let to = from
  while (to > 0 && pointer < middle(to - 1)) to--
  if (to === from) while (to < boxes.length - 1 && pointer > middle(to + 1)) to++
  if (!move(from, to)) return
  dragging.value = to
  settling = true
  await nextTick()
  settling = false
}
</script>
<template>
  <div ref="root" class="pk-blinds-table" tabindex="-1">
    <div class="pk-blinds-grid" role="table" aria-label="Blinds structure">
      <div class="pk-blinds-head" role="row">
        <span class="pk-blinds-th" role="columnheader">Level</span>
        <span v-for="[key, title] in columns" :key="key" class="pk-blinds-th pk-blinds-th--number" role="columnheader">{{ title }}</span>
        <span class="pk-blinds-th pk-blinds-th--number" role="columnheader">Minutes</span>
        <span v-if="!readonly" class="pk-blinds-th" role="columnheader"><span class="pk-sr">Remove</span></span>
      </div>
      <div
        v-for="(row, i) in rows" :key="row.key" class="pk-blinds-row" role="row" :aria-current="i === current || undefined"
        :class="{ 'pk-blinds-row--break': row.level.break, 'pk-blinds-row--dragging': dragging === i }"
      >
        <div class="pk-blinds-name" role="rowheader">
          <button
            v-if="!readonly" type="button" class="pk-blinds-grip" :aria-label="`Move ${name(row)}. Arrow up and down`"
            @pointerdown="dragStart($event, i)"
            @keydown.up.prevent="moveByKey(i, -1)" @keydown.down.prevent="moveByKey(i, 1)"
          ><GripVertical aria-hidden="true"/></button>
          <span class="pk-blinds-number">{{ row.number ?? 'Break' }}</span>
          <PkBadge v-if="i === current" tone="accent" solid>Now</PkBadge>
        </div>
        <template v-if="!row.level.break">
          <div v-for="[key, title] in columns" :key="key" class="pk-blinds-cell" role="cell" :data-title="title">
            <span v-if="readonly" class="pk-blinds-text">{{ formatChips(row.level[key]) }}</span>
            <PkNumberField v-else whole hide-label :label="`${title}, ${name(row)}`" :model-value="row.level[key] ?? 0" :step="100" @update:model-value="value => set(i, key, value)"/>
          </div>
        </template>
        <div class="pk-blinds-cell pk-blinds-cell--minutes" role="cell" data-title="Minutes">
          <span v-if="readonly" class="pk-blinds-text">{{ row.level.minutes }}</span>
          <PkNumberField v-else whole hide-label :label="`Minutes, ${name(row)}`" :model-value="row.level.minutes" :min="1" @update:model-value="value => set(i, 'minutes', value ?? 1)"/>
        </div>
        <div v-if="!readonly" class="pk-blinds-remove" role="cell"><PkIconButton :icon="Trash2" :label="`Remove ${name(row)}`" size="sm" destructive @click="remove(i)"/></div>
      </div>
    </div>
    <p v-if="!levels.length" class="pk-blinds-empty"><slot name="empty">No levels yet. Add the first one to start the structure.</slot></p>
    <span class="pk-sr" aria-live="polite">{{ said }}</span>
  </div>
</template>
<style>
.pk-blinds-table:focus-visible { outline: var(--pk-focus-ring); outline-offset: var(--pk-focus-offset); }
.pk-blinds-table { container-type: inline-size; min-width: 0; font: var(--pk-weight-regular) var(--pk-text-md)/1.4 var(--pk-font); font-variant-numeric: tabular-nums; color: var(--pk-ink); }
.pk-blinds-head, .pk-blinds-row { display: grid; grid-template-columns: 132px repeat(3, minmax(0, 1fr)) 88px; gap: var(--pk-space-2); align-items: center; padding-inline: var(--pk-space-2); }
.pk-blinds-table:has(.pk-blinds-remove) :is(.pk-blinds-head, .pk-blinds-row) { grid-template-columns: 132px repeat(3, minmax(0, 1fr)) 88px var(--pk-control-sm); }
.pk-blinds-head { padding-block: 0 var(--pk-space-2); color: var(--pk-ink-muted); font-size: var(--pk-text-xs); font-weight: var(--pk-weight-medium); }
.pk-blinds-th--number { padding-inline: var(--pk-space-3); text-align: end; }
.pk-blinds-row { padding-block: 6px; border-top: var(--pk-border) solid var(--pk-line); }
.pk-blinds-row--break { background: color-mix(in srgb, var(--pk-state-break) 10%, transparent); color: var(--pk-state-break); }
.pk-blinds-row--break .pk-blinds-cell--minutes { grid-column: 5; }
.pk-blinds-row[aria-current] { background: var(--pk-accent-tint); }
.pk-blinds-row--dragging { position: relative; z-index: 1; background: var(--pk-surface-raised); box-shadow: var(--pk-shadow-float); }
.pk-blinds-name { display: flex; align-items: center; gap: var(--pk-space-2); min-height: var(--pk-control-md); }
.pk-blinds-number { font-weight: var(--pk-weight-bold); }
.pk-blinds-grip { display: grid; place-items: center; width: 28px; height: 36px; padding: 0; border: 0; border-radius: var(--pk-radius-sm); background: none; color: var(--pk-ink-muted); cursor: grab; touch-action: none; }
.pk-blinds-grip svg { width: 18px; height: 18px; }
.pk-blinds-grip:active { cursor: grabbing; }
@media (hover: hover) { .pk-blinds-grip:hover { background: var(--pk-hover); color: var(--pk-ink); } }
.pk-blinds-grip:focus-visible { outline: var(--pk-focus-ring); outline-offset: 0; }
.pk-blinds-cell input { text-align: end; }
.pk-blinds-text { display: block; padding-inline: var(--pk-space-3); text-align: end; }
.pk-blinds-empty { margin: 0; padding: var(--pk-space-6) var(--pk-space-4); border-top: var(--pk-border) solid var(--pk-line); color: var(--pk-ink-muted); text-align: center; }
@container (max-width: 599px) {
  .pk-blinds-head { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .pk-blinds-table .pk-blinds-row.pk-blinds-row { grid-template-columns: repeat(3, minmax(0, 1fr)); padding-block: var(--pk-space-3); }
  .pk-blinds-row .pk-blinds-name { grid-column: 1; grid-row: 1; align-self: end; }
  .pk-blinds-row .pk-blinds-cell { grid-row: 2; }
  .pk-blinds-row .pk-blinds-remove { grid-column: 3; grid-row: 1; place-self: end; margin-bottom: 3px; }
  .pk-blinds-row .pk-blinds-cell.pk-blinds-cell--minutes { grid-column: 2; grid-row: 1; }
  .pk-blinds-cell::before { content: attr(data-title); display: block; margin-bottom: 3px; font-size: var(--pk-text-xs); color: var(--pk-ink-muted); }
  .pk-blinds-text, .pk-blinds-cell input { padding-inline: 0; text-align: start; }
}
</style>
