<script setup>
/* Draws what a section says (see sections.js), stacked in a column or along the bottom line. */
import { PkFit } from '@/design-system'

defineProps({ view: { type: Object, required: true }, inline: Boolean, align: { type: String, default: 'start' } })
</script>
<template>
  <p v-if="view.text" class="sec-text">{{ view.text }}</p>
  <div v-else-if="view.rows" class="sec-list">
    <p v-if="view.label" class="sec-label">{{ view.label }}</p>
    <dl class="sec-rows">
      <div v-for="row in view.rows" :key="row.name + row.value" class="sec-row" :class="{ 'sec-row--next': row.next, 'sec-row--skipped': row.skipped, 'sec-row--quiet': row.quiet }">
        <dt>{{ row.name }}</dt><dd><PkFit v-if="!inline" :text="row.value" align="end"/><template v-else>{{ row.value }}</template></dd>
      </div>
    </dl>
  </div>
  <dl v-else-if="inline" class="sec-figure"><dt class="sec-label">{{ view.label }}</dt><dd>{{ view.value }}<span v-if="view.note || (view.sub && !view.short)" class="sec-note">&nbsp;{{ [view.note, !view.short && view.sub].filter(Boolean).join(' ') }}</span></dd></dl>
  <dl v-else class="sec-figure">
    <dt class="sec-label"><PkFit :text="view.label" :align="align"/></dt>
    <dd><PkFit :text="`${view.value} ${view.note ?? ''}`" :align="align">{{ view.value }}<span v-if="view.note" class="sec-note">&nbsp;{{ view.note }}</span></PkFit></dd>
    <dd v-if="view.sub" class="sec-sub"><PkFit :text="view.sub" :align="align"/></dd>
  </dl>
</template>
<style>
/* 1em is the figure; ClockScreen decides how big that is from how much the column holds (LINES, there). */
.sec-figure, .sec-list, .sec-rows { margin: 0; min-width: 0; }
.sec-figure dd, .sec-rows dd { margin: 0; }
.sec-figure { font-weight: var(--pk-weight-bold); line-height: 1.02; color: var(--pk-stat-value); }
.sec-label { margin: 0; font-size: .52em; font-weight: var(--pk-weight-medium); line-height: 1.25; color: var(--pk-stat-label); }
.sec-note { font-size: .6em; font-weight: var(--pk-weight-medium); opacity: .85; }
.sec-figure .sec-sub { font-size: .62em; font-weight: var(--pk-weight-medium); line-height: 1.16; }
.sec-text { margin: 0; font-size: .6em; font-weight: var(--pk-weight-medium); line-height: 1.25; color: var(--pk-stat-value); text-wrap: balance; overflow-wrap: anywhere; }
.sec-row { display: flex; align-items: baseline; gap: .5em; padding: .08em .24em; margin-inline: -.24em; border-radius: .16em; font-size: .68em; line-height: 1.16; color: var(--pk-stat-value); }
.sec-row dt { flex: none; font-size: .84em; font-weight: var(--pk-weight-medium); color: var(--pk-stat-label); }
.sec-row dd { flex: 1; min-width: 0; font-weight: var(--pk-weight-bold); text-align: end; }
/* The prize the next player out takes: the one everybody is looking at. */
.sec-row--next { background: var(--pk-accent); color: var(--pk-on-accent); }
.sec-row--next dt { color: inherit; }
.sec-row--quiet dd { font-weight: var(--pk-weight-medium); }
.sec-row--skipped { position: relative; margin-top: .3em; }
.sec-row--skipped::before { content: ""; position: absolute; inset: -.19em .24em auto; border-top: .08em dotted var(--pk-stat-label); }
</style>
