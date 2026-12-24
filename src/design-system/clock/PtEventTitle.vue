<script setup>
/* Whose tournament this is, and which one. */
defineProps({ name: { type: String, required: true }, series: { type: String, default: '' } })
</script>
<template>
  <header class="pt-event">
    <h1 class="pt-event-name">{{ name }}</h1>
    <p v-if="series" class="pt-event-series">{{ series }}</p>
  </header>
</template>
<style>
.pt-event { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .8em; min-width: 0; font-family: var(--pt-font); font-size: var(--pt-stage-label); line-height: 1.25; }
.pt-event-name, .pt-event-series { margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: inherit; }
.pt-event-name { font-weight: var(--pt-weight-bold); color: var(--pt-event-name); }
.pt-event-series { font-weight: var(--pt-weight-medium); color: var(--pt-event-series); }
</style>
