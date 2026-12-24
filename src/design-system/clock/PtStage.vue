<script setup>
/* The screen the players look at. It measures itself and everything inside is sized from it (--pt-u), so the same pieces fill a
 * television, a projector and a phone. The person's background is painted here, on its own layer, and nowhere else. */
defineProps({
  as: { type: String, default: 'div' },
  /** A picture of a stage (a theme's preview): everything keeps its proportion, however small. */
  miniature: Boolean
})
</script>
<template>
  <component :is="as" class="pt-stage" :class="{ 'pt-stage--miniature': miniature }"><div class="pt-stage-ground" aria-hidden="true"/><slot/></component>
</template>
<style>
.pt-stage { container-type: size; position: relative; isolation: isolate; overflow: hidden; width: 100%; height: 100%; background: var(--pt-canvas); color: var(--pt-ink); font-family: var(--pt-font); font-variant-numeric: tabular-nums; }
.pt-stage--miniature { --pt-floor: 0; }
.pt-stage-ground { position: absolute; inset: 0; z-index: -1; background: var(--pt-stage-bg); background-position: center; background-size: cover; }
</style>
