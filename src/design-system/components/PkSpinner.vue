<script setup>
/* Waiting, drawn as the edge of a chip turning. */
defineProps({ label: { type: String, default: '' } })
</script>
<template>
  <span class="pk-spinner" :role="label ? 'status' : undefined">
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="3" opacity=".25"/>
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="3" pathLength="12" stroke-dasharray="1.6 2.4"/>
    </svg>
    <span v-if="label" class="pk-sr">{{ label }}</span>
  </span>
</template>
<style>
.pk-spinner { display: inline-flex; width: 1.25em; height: 1.25em; }
.pk-spinner svg { width: 100%; height: 100%; animation: pk-turn 1.6s linear infinite; }
@keyframes pk-turn { to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) { .pk-spinner svg { animation: pk-breathe 1.6s ease-in-out infinite alternate; } }
@keyframes pk-breathe { from { opacity: .4; } }
</style>
