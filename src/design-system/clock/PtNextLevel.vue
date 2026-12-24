<script setup>
/* What is played after this: the blinds, the ante and how long. `last` when nothing is. */
import { computed } from 'vue'
import PtFit from './PtFit.vue'
import { formatChips } from './format.js'

const props = defineProps({
  small: { type: [Number, String], default: 0 },
  big: { type: [Number, String], default: 0 },
  ante: { type: [Number, String], default: 0 },
  minutes: { type: Number, default: 0 },
  last: Boolean,
  compactFrom: { type: Number, default: Infinity },
  locale: { type: String, default: undefined }
})
const chips = value => formatChips(value, props)
const note = computed(() => [props.ante && `ante ${chips(props.ante)}`, props.minutes && `${props.minutes} min`].filter(Boolean).join(', '))
const value = computed(() => props.last ? 'Last level' : `${chips(props.small)} / ${chips(props.big)}`)
</script>
<template>
  <dl class="pt-next">
    <dt class="pt-next-label">Next level</dt>
    <dd class="pt-next-value"><PtFit :text="value"/></dd>
    <dd v-if="!last && note" class="pt-next-note"><PtFit :text="note"/></dd>
  </dl>
</template>
<style>
.pt-next { min-width: 0; margin: 0; font-family: var(--pt-font); color: var(--pt-next-value); }
.pt-next-label, .pt-next-note { font-size: var(--pt-stage-label); font-weight: var(--pt-weight-medium); line-height: 1.25; opacity: .8; }
.pt-next-value { margin: 0; font-size: var(--pt-stage-value); font-weight: var(--pt-weight-bold); line-height: 1.15; }
.pt-next-note { margin: 0; }
.pt-next-aside { font-size: .68em; font-weight: var(--pt-weight-medium); opacity: .8; }
</style>
