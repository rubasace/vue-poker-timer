<script setup>
/* A count the director changes by one during play: entries, knock-outs, re-entries. The number is big because it gets checked, and the
 * buttons are far apart so a tired thumb does not hit the other one. The field itself takes typing and the arrow keys, and whole numbers only. */
import { useId } from 'vue'
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import { Minus, Plus } from '@lucide/vue'
import { useTypedNumber } from './number.js'

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  min: { type: Number, default: 0 },
  max: { type: Number, default: undefined },
  step: { type: Number, default: 1 },
  disabled: Boolean,
  addLabel: { type: String, default: '' },
  removeLabel: { type: String, default: '' },
  locale: { type: String, default: () => navigator.language }
})
const model = defineModel({ type: Number, default: 0 })
const id = useId()
const { typed, format } = useTypedNumber({ locale: () => props.locale, whole: () => true, value: () => model.value, shown: () => ({ useGrouping: 'always', maximumFractionDigits: 0 }) })
</script>
<template>
  <div class="pk-stepper" :data-disabled="disabled || undefined">
    <label class="pk-stepper-label" :for="id">{{ label }}</label>
    <NumberFieldRoot
      :id="id" :model-value="model" :min="min" :max="max" :step="step" :disabled="disabled" :locale="locale" :format-options="format" disable-wheel-change class="pk-stepper-row" v-bind="typed"
      @update:model-value="value => model = Number.isFinite(value) ? value : min"
    >
      <NumberFieldDecrement class="pk-button pk-button--secondary pk-button--lg pk-icon-button" :aria-label="removeLabel || `One less: ${label}`">
        <Minus aria-hidden="true"/>
      </NumberFieldDecrement>
      <NumberFieldInput class="pk-stepper-value" :aria-describedby="hint ? `${id}-hint` : undefined"/>
      <NumberFieldIncrement class="pk-button pk-button--tonal pk-button--lg pk-icon-button" :aria-label="addLabel || `One more: ${label}`">
        <Plus aria-hidden="true"/>
      </NumberFieldIncrement>
    </NumberFieldRoot>
    <p v-if="hint" :id="`${id}-hint`" class="pk-stepper-hint">{{ hint }}</p>
  </div>
</template>
<style>
.pk-stepper { display: grid; align-content: start; gap: var(--pk-space-2); min-width: 0; font: var(--pk-weight-regular) var(--pk-text-md)/1.45 var(--pk-font); color: var(--pk-ink); }
.pk-stepper-label { font-weight: var(--pk-weight-medium); text-align: center; }
.pk-stepper-row { display: flex; align-items: center; justify-content: space-between; gap: var(--pk-space-2); }
.pk-stepper-value {
  flex: 1; width: 100%; min-width: 0; height: var(--pk-control-lg); padding: 0; border: 0; border-radius: var(--pk-radius-md); background: none; color: inherit; text-align: center;
  font: var(--pk-weight-bold) var(--pk-text-2xl)/1 var(--pk-font); font-variant-numeric: tabular-nums;
}
.pk-stepper-value:focus-visible { outline: var(--pk-focus-ring); outline-offset: -2px; }
.pk-stepper-hint { margin: 0; font-size: var(--pk-text-sm); color: var(--pk-ink-muted); text-align: center; }
.pk-stepper[data-disabled] { color: var(--pk-line-strong); }
</style>
