<script setup>
/* A number typed in, formatted when the field is left: money (`currency`), chips, minutes (`unit`). Up and Down step it, Page Up and
 * Page Down by ten steps, Home and End go to its limits. For a number changed by one again and again, use PkStepper. */
import { computed } from 'vue'
import { NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import PkField from './PkField.vue'
import { typedNumber } from './number.js'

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
  /** The browser's language unless given: it decides the signs shown. A decimal typed with the other language's sign is understood too. */
  locale: { type: String, default: () => navigator.language }
})
/** Null while the field is empty. */
const model = defineModel({ type: Number, default: null })
const format = computed(() => ({ useGrouping: 'always', ...props.currency ? { style: 'currency', currency: props.currency, ...Number.isInteger(model.value ?? 0) && { minimumFractionDigits: 0 } } : { maximumFractionDigits: 2 } }))
const typed = typedNumber(() => props.locale)
</script>
<template>
  <PkField v-slot="{ control }" v-bind="{ label, hint, error, hideLabel, disabled }">
    <NumberFieldRoot
      :id="control.id" :model-value="model" :min="min" :max="max" :step="step" :step-snapping="false" :disabled="disabled" :locale="locale" :format-options="format" disable-wheel-change v-bind="typed"
      class="pk-box pk-number" @update:model-value="value => model = Number.isFinite(value) ? value : null"
    >
      <NumberFieldInput :aria-describedby="control['aria-describedby']" :aria-invalid="control['aria-invalid']"/>
      <span v-if="unit" class="pk-number-unit" aria-hidden="true">{{ unit }}</span>
    </NumberFieldRoot>
  </PkField>
</template>
<style>
.pk-number { gap: var(--pk-space-2); }
.pk-number-unit { flex: none; font-size: var(--pk-text-sm); color: var(--pk-ink-muted); }
</style>
