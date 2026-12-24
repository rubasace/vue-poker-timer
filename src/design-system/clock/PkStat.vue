<script setup>
/* One figure and its name: players, average stack, prize pool. On the stage it is sized for the room; with `panel`, for the desk. */
import PkFit from './PkFit.vue'

defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  /** Said after the value, quieter: 'of 64'. */
  note: { type: String, default: '' },
  panel: Boolean
})
</script>
<template>
  <dl class="pk-stat" :class="{ 'pk-stat--panel': panel }">
    <dt class="pk-stat-label">{{ label }}</dt>
    <dd class="pk-stat-value"><PkFit :text="`${value} ${note}`">{{ value }}<span v-if="note" class="pk-stat-note">&nbsp;{{ note }}</span></PkFit></dd>
  </dl>
</template>
<style>
.pk-stat { min-width: 0; margin: 0; font-family: var(--pk-font); }
.pk-stat-label { font-size: var(--pk-stage-label); font-weight: var(--pk-weight-medium); line-height: 1.25; color: var(--pk-stat-label); }
.pk-stat-value { margin: 0; font-size: var(--pk-stage-value); font-weight: var(--pk-weight-bold); line-height: 1.15; color: var(--pk-stat-value); }
.pk-stat-note { font-size: .68em; font-weight: var(--pk-weight-medium); opacity: .8; }
/* In a panel the ground is the theme's own surface, not the person's background, so it takes the theme's own ink. */
.pk-stat--panel .pk-stat-label { font-size: var(--pk-text-sm); color: var(--pk-ink-muted); }
.pk-stat--panel .pk-stat-value { font-size: var(--pk-text-xl); color: var(--pk-ink); }
</style>
