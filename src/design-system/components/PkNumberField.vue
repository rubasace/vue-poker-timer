<script setup>
/* A number typed in, formatted when the field is left: money (`currency`), chips and minutes (`whole`, with a `unit` or not). Up and Down step it, Page Up and
 * Page Down by ten steps, Home and End go to its limits. For a number changed by one again and again, use PkStepper. */
import { NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import PkField from './PkField.vue'
import { useTypedNumber } from './number.js'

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
  /** Chips, minutes, players: no decimals, neither shown nor taken. */
  whole: Boolean,
  /** The browser's language unless given: it decides the signs shown. What is typed is understood with either language's. */
  locale: { type: String, default: () => navigator.language }
})
/** Null while the field is empty. */
const model = defineModel({ type: Number, default: null })
const { typed, format } = useTypedNumber({
  locale: () => props.locale,
  whole: () => props.whole,
  value: () => model.value,
  shown: () => ({
    useGrouping: 'always', ...(props.whole || !props.currency) && { maximumFractionDigits: props.whole ? 0 : 2 },
    ...props.currency && { style: 'currency', currency: props.currency, ...(props.whole || Number.isInteger(model.value ?? 0)) && { minimumFractionDigits: 0 } }
  })
})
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
