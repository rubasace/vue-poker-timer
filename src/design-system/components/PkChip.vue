<script setup>
/* A chip from above: a clay body, eight edge spots, a printed inlay. It wears the theme named, whatever is around it. For choosing a
 * theme; it is not decoration. */
defineProps({ theme: { type: String, default: undefined }, text: { type: String, default: '' } })
</script>
<template>
  <span class="pk-chip" :data-pk-theme="theme" aria-hidden="true">
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="48" fill="var(--pk-chip-body)" stroke="var(--pk-line-strong)" stroke-width="1"/>
      <g fill="none" stroke-width="14">
        <circle cx="50" cy="50" r="41" stroke="var(--pk-chip-spot)" pathLength="80" stroke-dasharray="6 14" stroke-dashoffset="3"/>
        <circle cx="50" cy="50" r="41" stroke="var(--pk-chip-spot-alt)" pathLength="80" stroke-dasharray="1.6 18.4" stroke-dashoffset="-9.2"/>
      </g>
      <circle cx="50" cy="50" r="30" fill="var(--pk-canvas)" stroke="var(--pk-chip-spot)" stroke-width="1.5"/>
      <text x="50" y="51" text-anchor="middle" dominant-baseline="central" fill="var(--pk-ink)">{{ text }}</text>
    </svg>
  </span>
</template>
<style>
.pk-chip { display: inline-flex; flex: none; width: 1em; height: 1em; font-size: 56px; }
.pk-chip svg { width: 100%; height: 100%; }
.pk-chip text { font: 700 25px var(--pk-font); font-stretch: 84%; font-variant-numeric: tabular-nums; }
</style>
