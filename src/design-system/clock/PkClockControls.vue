<script setup>
/* What the director does to the clock while it runs: start and stop, change level, give or take time. It stands on a panel of its own, so
 * it is readable over any background. It decides nothing: every press is an event. */
import { computed } from 'vue'
import { Pause, Play, SkipBack, SkipForward } from '@lucide/vue'
import PkButton from '../components/PkButton.vue'
import PkIconButton from '../components/PkIconButton.vue'

const props = defineProps({
  paused: Boolean,
  /** Seconds one press of − or + moves. */
  step: { type: Number, default: 60 },
  canPrevious: { type: Boolean, default: true },
  canNext: { type: Boolean, default: true },
  /** There is at least one `step` left to take off. */
  canReduce: { type: Boolean, default: true }
})
defineEmits(['toggle', 'previous', 'next', 'adjust'])
const amount = computed(() => props.step % 60 ? `${props.step} s` : `${props.step / 60} min`)
</script>
<template>
  <div class="pk-controls" role="group" aria-label="Clock controls">
    <PkIconButton :icon="SkipBack" label="Previous level" size="lg" :disabled="!canPrevious" @click="$emit('previous')"/>
    <PkButton class="pk-controls-time" variant="ghost" :aria-label="`Take ${amount} off`" :disabled="!canReduce" @click="$emit('adjust', -step)">−{{ amount }}</PkButton>
    <PkIconButton class="pk-controls-play" :icon="paused ? Play : Pause" :label="paused ? 'Start the clock' : 'Pause the clock'" variant="primary" size="lg" round @click="$emit('toggle')"/>
    <PkButton class="pk-controls-time" variant="ghost" :aria-label="`Add ${amount}`" @click="$emit('adjust', step)">+{{ amount }}</PkButton>
    <PkIconButton :icon="SkipForward" label="Next level" size="lg" :disabled="!canNext" @click="$emit('next')"/>
  </div>
</template>
<style>
.pk-controls { display: inline-flex; align-items: center; justify-content: center; gap: var(--pk-space-1); max-width: 100%; padding: var(--pk-space-2); border: var(--pk-border) solid var(--pk-line); border-radius: var(--pk-radius-lg); background: var(--pk-surface); color: var(--pk-ink); }
.pk-controls .pk-controls-time { min-width: 84px; min-height: var(--pk-control-lg); padding-inline: var(--pk-space-2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.pk-controls .pk-controls-play { margin-inline: var(--pk-space-1); font-size: 1.3rem; }
@media (max-width: 400px) { .pk-controls { gap: 0; padding: var(--pk-space-1); } .pk-controls .pk-controls-time { min-width: 0; padding-inline: 6px; } }
</style>
