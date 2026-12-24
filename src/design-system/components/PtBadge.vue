<script setup>
/* A state in a word or a number: Playing now, Off, 12 left. Not a button. */
defineProps({ tone: { type: String, default: 'neutral', validator: v => ['neutral', 'accent', 'positive', 'warning', 'danger'].includes(v) }, solid: Boolean })
</script>
<template><span class="pt-badge" :class="[`pt-badge--${tone}`, { 'pt-badge--solid': solid }]"><slot/></span></template>
<style>
.pt-badge {
  --_c: var(--pt-ink-muted); --_tint: var(--pt-surface-sunken); --_on: var(--pt-canvas);
  display: inline-flex; align-items: center; gap: 5px; min-height: 22px; padding: 0 8px; border-radius: var(--pt-radius-sm); background: var(--_tint); color: var(--_c); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--_c) 34%, transparent);
  font: var(--pt-weight-medium) var(--pt-text-xs)/1.3 var(--pt-font); font-variant-numeric: tabular-nums; white-space: nowrap;
}
.pt-badge--accent { --_c: var(--pt-accent); --_tint: var(--pt-accent-tint); --_on: var(--pt-on-accent); }
.pt-badge--positive { --_c: var(--pt-positive); --_tint: var(--pt-positive-tint); --_on: var(--pt-on-positive); }
.pt-badge--warning { --_c: var(--pt-warning); --_tint: var(--pt-warning-tint); --_on: var(--pt-on-warning); }
.pt-badge--danger { --_c: var(--pt-danger); --_tint: var(--pt-danger-tint); --_on: var(--pt-on-danger); }
.pt-badge--solid { background: var(--_c); color: var(--_on); box-shadow: none; }
.pt-badge svg { width: 13px; height: 13px; }
</style>
