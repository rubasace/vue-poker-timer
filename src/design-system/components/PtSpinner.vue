<script setup>
/* Waiting, drawn as the edge of a chip turning. */
defineProps({ label: { type: String, default: '' } })
</script>
<template>
  <span class="pt-spinner" :role="label ? 'status' : undefined">
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="3" opacity=".25"/>
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="3" pathLength="12" stroke-dasharray="1.6 2.4"/>
    </svg>
    <span v-if="label" class="pt-sr">{{ label }}</span>
  </span>
</template>
<style>
.pt-spinner { display: inline-flex; width: 1.25em; height: 1.25em; }
.pt-spinner svg { width: 100%; height: 100%; animation: pt-turn 1.6s linear infinite; }
@keyframes pt-turn { to { rotate: 360deg; } }
@media (prefers-reduced-motion: reduce) { .pt-spinner svg { animation: pt-breathe 1.6s ease-in-out infinite alternate; } }
@keyframes pt-breathe { from { opacity: .4; } }
</style>
