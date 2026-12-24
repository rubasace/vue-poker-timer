<script setup>
/* What is played after this: the blinds, the ante and how long. `last` when nothing is. The first of the facts around the clock, and
 * bigger than the rest. */
import { computed } from 'vue'
import PkFit from './PkFit.vue'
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
const chips = value => formatChips(value, { ...props, exact: true })
const note = computed(() => [props.ante && `ante ${chips(props.ante)}`, props.minutes && `${props.minutes} min`].filter(Boolean).join(', '))
const value = computed(() => props.last ? 'Last level' : `${chips(props.small)} / ${chips(props.big)}`)
</script>
<template>
  <dl class="pk-next pk-next--lead">
    <dt class="pk-next-label">Next level</dt>
    <dd class="pk-next-value"><PkFit :text="value"/></dd>
    <dd v-if="!last && note" class="pk-next-note"><PkFit :text="note"/></dd>
  </dl>
</template>
<style>
.pk-next { min-width: 0; margin: 0; font-family: var(--pk-font); color: var(--pk-next-value); }
.pk-next-label, .pk-next-note { font-size: var(--pk-stage-label); font-weight: var(--pk-weight-medium); line-height: 1.25; opacity: .8; }
.pk-next-value { margin: 0; font-size: var(--pk-stage-value); font-weight: var(--pk-weight-bold); line-height: 1.15; }
.pk-next--lead .pk-next-value { font-size: var(--pk-stage-next); }
.pk-next-note { margin: 0; }
.pk-next-aside { font-size: .68em; font-weight: var(--pk-weight-medium); opacity: .8; }
</style>
