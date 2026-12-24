<script setup>
/* The blinds being played (or, on a break, the next ones) and the ante. In full, however long: 1,000,000 / 2,000,000 gets narrower, then smaller, and stays on one
 * line. `compactFrom` writes 1M instead, from the amount given. */
import { computed } from 'vue'
import PkFit from './PkFit.vue'
import { formatChips } from './format.js'

const props = defineProps({
  small: { type: [Number, String], required: true },
  big: { type: [Number, String], required: true },
  ante: { type: [Number, String], default: 0 },
  /** On a break these are the next ones: 'Level 8 blinds'. */
  label: { type: String, default: 'Blinds' },
  compactFrom: { type: Number, default: Infinity },
  locale: { type: String, default: undefined }
})
const chips = value => formatChips(value, props)
const blinds = computed(() => `${chips(props.small)} / ${chips(props.big)}`)
</script>
<template>
  <dl class="pk-blinds" :class="{ 'pk-blinds--no-ante': !ante }">
    <div class="pk-blinds-part">
      <dt class="pk-blinds-label">{{ label }}</dt>
      <dd class="pk-blinds-value"><PkFit :text="blinds">{{ chips(small) }}<span class="pk-blinds-slash"> / </span>{{ chips(big) }}</PkFit></dd>
    </div>
    <div v-if="ante" class="pk-blinds-part">
      <dt class="pk-blinds-label">Ante</dt>
      <dd class="pk-blinds-value"><PkFit :text="chips(ante)"/></dd>
    </div>
  </dl>
</template>
<style>
.pk-blinds { display: grid; grid-template-columns: minmax(0, 2.35fr) minmax(0, 1fr); gap: max(3 * var(--pk-u), 18px * var(--pk-floor, 1)); margin: 0; font-family: var(--pk-font); }
.pk-blinds--no-ante { grid-template-columns: minmax(0, 1fr); }
.pk-blinds-part { min-width: 0; }
.pk-blinds-label { font-size: var(--pk-stage-label); font-weight: var(--pk-weight-medium); line-height: 1.2; color: var(--pk-blinds-label); }
.pk-blinds-value { margin: 0; font-size: var(--pk-stage-blinds); font-weight: var(--pk-weight-bold); line-height: 1.08; color: var(--pk-blinds-value); }
.pk-blinds-slash { font-weight: var(--pk-weight-regular); opacity: .7; }
</style>
