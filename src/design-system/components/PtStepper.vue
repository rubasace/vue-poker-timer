<script setup>
/* A count the director changes by one during play: entries, knock-outs, re-entries. The number is big because it gets checked, and the
 * buttons are far apart so a tired thumb does not hit the other one. The field itself takes typing and the arrow keys. */
import { useId } from 'vue'
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import { Minus, Plus } from '@lucide/vue'

defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  min: { type: Number, default: 0 },
  max: { type: Number, default: undefined },
  step: { type: Number, default: 1 },
  disabled: Boolean,
  addLabel: { type: String, default: '' },
  removeLabel: { type: String, default: '' }
})
const model = defineModel({ type: Number, default: 0 })
const id = useId()
</script>
<template>
  <div class="pt-stepper" :data-disabled="disabled || undefined">
    <label class="pt-stepper-label" :for="id">{{ label }}</label>
    <NumberFieldRoot
      :id="id" :model-value="model" :min="min" :max="max" :step="step" :disabled="disabled" disable-wheel-change class="pt-stepper-row"
      @update:model-value="value => model = Number.isFinite(value) ? value : min"
    >
      <NumberFieldDecrement class="pt-button pt-button--secondary pt-button--lg pt-icon-button" :aria-label="removeLabel || `One less: ${label}`">
        <Minus aria-hidden="true"/>
      </NumberFieldDecrement>
      <NumberFieldInput class="pt-stepper-value" :aria-describedby="hint ? `${id}-hint` : undefined"/>
      <NumberFieldIncrement class="pt-button pt-button--tonal pt-button--lg pt-icon-button" :aria-label="addLabel || `One more: ${label}`">
        <Plus aria-hidden="true"/>
      </NumberFieldIncrement>
    </NumberFieldRoot>
    <p v-if="hint" :id="`${id}-hint`" class="pt-stepper-hint">{{ hint }}</p>
  </div>
</template>
<style>
.pt-stepper { display: grid; align-content: start; gap: var(--pt-space-2); min-width: 0; font: var(--pt-weight-regular) var(--pt-text-md)/1.45 var(--pt-font); color: var(--pt-ink); }
.pt-stepper-label { font-weight: var(--pt-weight-medium); text-align: center; }
.pt-stepper-row { display: flex; align-items: center; justify-content: space-between; gap: var(--pt-space-2); }
.pt-stepper-value {
  flex: 1; width: 100%; min-width: 0; height: var(--pt-control-lg); padding: 0; border: 0; border-radius: var(--pt-radius-md); background: none; color: inherit; text-align: center;
  font: var(--pt-weight-bold) var(--pt-text-2xl)/1 var(--pt-font); font-variant-numeric: tabular-nums;
}
.pt-stepper-value:focus-visible { outline: var(--pt-focus-ring); outline-offset: -2px; }
.pt-stepper-hint { margin: 0; font-size: var(--pt-text-sm); color: var(--pt-ink-muted); text-align: center; }
.pt-stepper[data-disabled] { color: var(--pt-line-strong); }
</style>
