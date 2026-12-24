<script setup>
/* Whose tournament this is, and which one. */
defineProps({ name: { type: String, required: true }, series: { type: String, default: '' } })
</script>
<template>
  <header class="pk-event">
    <h1 class="pk-event-name">{{ name }}</h1>
    <p v-if="series" class="pk-event-series">{{ series }}</p>
  </header>
</template>
<style>
.pk-event { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .8em; min-width: 0; font-family: var(--pk-font); font-size: var(--pk-stage-label); line-height: 1.25; }
.pk-event-name, .pk-event-series { margin: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: inherit; }
.pk-event-name { font-weight: var(--pk-weight-bold); color: var(--pk-event-name); }
.pk-event-series { font-weight: var(--pk-weight-medium); color: var(--pk-event-series); }
</style>
