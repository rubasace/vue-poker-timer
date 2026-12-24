<script setup>
/* One figure and its name: players, average stack, prize pool. On the stage it is sized for the room; with `panel`, for the desk. */
import PtFit from './PtFit.vue'

defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  /** Said after the value, quieter: 'of 64'. */
  note: { type: String, default: '' },
  panel: Boolean
})
</script>
<template>
  <dl class="pt-stat" :class="{ 'pt-stat--panel': panel }">
    <dt class="pt-stat-label">{{ label }}</dt>
    <dd class="pt-stat-value"><PtFit :text="`${value} ${note}`">{{ value }}<span v-if="note" class="pt-stat-note">&nbsp;{{ note }}</span></PtFit></dd>
  </dl>
</template>
<style>
.pt-stat { min-width: 0; margin: 0; font-family: var(--pt-font); }
.pt-stat-label { font-size: var(--pt-stage-label); font-weight: var(--pt-weight-medium); line-height: 1.25; color: var(--pt-stat-label); }
.pt-stat-value { margin: 0; font-size: var(--pt-stage-value); font-weight: var(--pt-weight-bold); line-height: 1.15; color: var(--pt-stat-value); }
.pt-stat-note { font-size: .68em; font-weight: var(--pt-weight-medium); opacity: .8; }
/* In a panel the ground is the theme's own surface, not the person's background, so it takes the theme's own ink. */
.pt-stat--panel .pt-stat-label { font-size: var(--pt-text-sm); color: var(--pt-ink-muted); }
.pt-stat--panel .pt-stat-value { font-size: var(--pt-text-xl); color: var(--pt-ink); }
</style>
