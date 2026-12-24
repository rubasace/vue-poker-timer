<script setup>
/* The screen the players look at. It measures itself and everything inside is sized from it (--pk-u), so the same pieces fill a
 * television, a projector and a phone. The person's background is painted here, on its own layer, and nowhere else. */
defineProps({
  as: { type: String, default: 'div' },
  /** A picture of a stage (a theme's preview): everything keeps its proportion, however small. */
  miniature: Boolean
})
</script>
<template>
  <component :is="as" class="pk-stage" :class="{ 'pk-stage--miniature': miniature }"><div class="pk-stage-ground" aria-hidden="true"/><slot/></component>
</template>
<style>
.pk-stage { container-type: size; position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; background: var(--pk-canvas); color: var(--pk-ink); font-family: var(--pk-font); font-weight: var(--pk-weight-regular); font-variant-numeric: tabular-nums; }
.pk-stage--miniature { --pk-floor: 0; }
.pk-stage-ground { position: absolute; inset: 0; z-index: -1; background: var(--pk-stage-bg); background-position: center; background-size: cover; }
</style>
