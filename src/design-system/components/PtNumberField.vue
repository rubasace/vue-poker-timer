<script setup>
/* A number typed in, formatted when the field is left: money (`currency`), chips, minutes (`unit`). Up and Down step it, Page Up and
 * Page Down by ten steps, Home and End go to its limits. For a number changed by one again and again, use PtStepper. */
import { computed } from 'vue'
import { NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import PtField from './PtField.vue'

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  hideLabel: Boolean,
  disabled: Boolean,
  min: { type: Number, default: 0 },
  max: { type: Number, default: undefined },
  step: { type: Number, default: 1 },
  currency: { type: String, default: '' },
  unit: { type: String, default: '' },
  /** The browser's language unless given: it decides the decimal and grouping signs, typed and shown. */
  locale: { type: String, default: () => navigator.language }
})
/** Null while the field is empty. */
const model = defineModel({ type: Number, default: null })
const format = computed(() => ({ useGrouping: 'always', ...props.currency ? { style: 'currency', currency: props.currency, minimumFractionDigits: 0 } : { maximumFractionDigits: 2 } }))
</script>
<template>
  <PtField v-slot="{ control }" v-bind="{ label, hint, error, hideLabel, disabled }">
    <NumberFieldRoot
      :id="control.id" :model-value="model" :min="min" :max="max" :step="step" :step-snapping="false" :disabled="disabled" :locale="locale" :format-options="format" disable-wheel-change
      class="pt-box pt-number" @update:model-value="value => model = Number.isFinite(value) ? value : null"
    >
      <NumberFieldInput :aria-describedby="control['aria-describedby']" :aria-invalid="control['aria-invalid']"/>
      <span v-if="unit" class="pt-number-unit" aria-hidden="true">{{ unit }}</span>
    </NumberFieldRoot>
  </PtField>
</template>
<style>
.pt-number { gap: var(--pt-space-2); }
.pt-number-unit { flex: none; font-size: var(--pt-text-sm); color: var(--pt-ink-muted); }
</style>
