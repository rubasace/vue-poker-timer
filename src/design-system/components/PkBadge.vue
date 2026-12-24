<script setup>
/* A state in a word or a number: Playing now, Off, 12 left. Not a button. */
defineProps({ tone: { type: String, default: 'neutral', validator: v => ['neutral', 'accent', 'positive', 'warning', 'danger'].includes(v) }, solid: Boolean })
</script>
<template><span class="pk-badge" :class="[`pk-badge--${tone}`, { 'pk-badge--solid': solid }]"><slot/></span></template>
<style>
.pk-badge {
  --_c: var(--pk-ink-muted); --_tint: var(--pk-surface-sunken); --_on: var(--pk-canvas);
  display: inline-flex; align-items: center; gap: 5px; min-height: 22px; padding: 0 8px; border-radius: var(--pk-radius-sm); background: var(--_tint); color: var(--_c); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--_c) 34%, transparent);
  font: var(--pk-weight-medium) var(--pk-text-xs)/1.3 var(--pk-font); font-variant-numeric: tabular-nums; white-space: nowrap;
}
.pk-badge--accent { --_c: var(--pk-accent); --_tint: var(--pk-accent-tint); --_on: var(--pk-on-accent); }
.pk-badge--positive { --_c: var(--pk-positive); --_tint: var(--pk-positive-tint); --_on: var(--pk-on-positive); }
.pk-badge--warning { --_c: var(--pk-warning); --_tint: var(--pk-warning-tint); --_on: var(--pk-on-warning); }
.pk-badge--danger { --_c: var(--pk-danger); --_tint: var(--pk-danger-tint); --_on: var(--pk-on-danger); }
.pk-badge--solid { background: var(--_c); color: var(--_on); box-shadow: none; }
.pk-badge svg { width: 13px; height: 13px; }
</style>
