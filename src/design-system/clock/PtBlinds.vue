<script setup>
/* The blinds being played, and the ante. In full, however long: 1,000,000 / 2,000,000 gets narrower, then smaller, and stays on one
 * line. `compactFrom` writes 1M instead, from the amount given. */
import { computed } from 'vue'
import PtFit from './PtFit.vue'
import { formatChips } from './format.js'

const props = defineProps({
  small: { type: [Number, String], required: true },
  big: { type: [Number, String], required: true },
  ante: { type: [Number, String], default: 0 },
  compactFrom: { type: Number, default: Infinity },
  locale: { type: String, default: undefined }
})
const chips = value => formatChips(value, props)
const blinds = computed(() => `${chips(props.small)} / ${chips(props.big)}`)
</script>
<template>
  <dl class="pt-blinds" :class="{ 'pt-blinds--no-ante': !ante }">
    <div class="pt-blinds-part">
      <dt class="pt-blinds-label">Blinds</dt>
      <dd class="pt-blinds-value"><PtFit :text="blinds">{{ chips(small) }}<span class="pt-blinds-slash"> / </span>{{ chips(big) }}</PtFit></dd>
    </div>
    <div v-if="ante" class="pt-blinds-part">
      <dt class="pt-blinds-label">Ante</dt>
      <dd class="pt-blinds-value"><PtFit :text="chips(ante)"/></dd>
    </div>
  </dl>
</template>
<style>
.pt-blinds { display: grid; grid-template-columns: minmax(0, 2.35fr) minmax(0, 1fr); gap: max(3 * var(--pt-u), 18px * var(--pt-floor, 1)); margin: 0; font-family: var(--pt-font); }
.pt-blinds--no-ante { grid-template-columns: minmax(0, 1fr); }
.pt-blinds-part { min-width: 0; }
.pt-blinds-label { font-size: var(--pt-stage-label); font-weight: var(--pt-weight-medium); line-height: 1.2; color: var(--pt-blinds-label); }
.pt-blinds-value { margin: 0; font-size: var(--pt-stage-blinds); font-weight: var(--pt-weight-bold); line-height: 1.08; color: var(--pt-blinds-value); }
.pt-blinds-slash { font-weight: var(--pt-weight-regular); opacity: .7; }
</style>
