<script setup>
/* A choice that takes effect with the rest of a form, or one of several that can be ticked together (what to export). For something
 * that turns on at once, use PkSwitch. With `value`, v-model is the array of ticked values. */
import { computed, useId } from 'vue'
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'
import { Check, Minus } from '@lucide/vue'

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  value: { type: [String, Number], default: undefined },
  indeterminate: Boolean,
  disabled: Boolean
})
const model = defineModel({ type: [Boolean, Array], default: false })
const id = useId()
const checked = computed({
  get: () => props.indeterminate ? 'indeterminate' : Array.isArray(model.value) ? model.value.includes(props.value) : model.value,
  set(on) {
    if (!Array.isArray(model.value)) model.value = on === true
    else model.value = on ? [...model.value, props.value] : model.value.filter(value => value !== props.value)
  }
})
</script>
<template>
  <div class="pk-choice" :data-disabled="disabled || undefined">
    <CheckboxRoot :id="id" v-model="checked" class="pk-checkbox" :disabled="disabled" :aria-describedby="hint ? `${id}-hint` : undefined">
      <CheckboxIndicator class="pk-checkbox-mark"><component :is="indeterminate ? Minus : Check" :stroke-width="3.2" aria-hidden="true"/></CheckboxIndicator>
    </CheckboxRoot>
    <div class="pk-choice-words">
      <label class="pk-choice-label" :for="id">{{ label }}</label>
      <p v-if="hint" :id="`${id}-hint`" class="pk-choice-hint">{{ hint }}</p>
    </div>
  </div>
</template>
<style>
.pk-choice { display: flex; align-items: flex-start; gap: 10px; min-width: 0; font: var(--pk-weight-regular) var(--pk-text-md)/1.45 var(--pk-font); color: var(--pk-ink); }
.pk-choice-label { cursor: pointer; }
.pk-choice-hint { margin: 0; font-size: var(--pk-text-sm); color: var(--pk-ink-muted); }
/* Its hint keeps its colour: it is where the reason is. */
.pk-choice[data-disabled] .pk-choice-label { color: var(--pk-line-strong); cursor: not-allowed; }
.pk-checkbox {
  position: relative; flex: none; display: grid; place-items: center; width: 20px; height: 20px; margin: 1px 0 0; padding: 0;
  border: 1.5px solid var(--pk-line-strong); border-radius: var(--pk-radius-sm); background: var(--pk-surface-sunken); color: var(--pk-on-accent); cursor: pointer;
  transition: background-color var(--pk-dur-fast) var(--pk-ease), border-color var(--pk-dur-fast) var(--pk-ease);
}
.pk-checkbox::after { content: ""; position: absolute; inset: -12px; }
.pk-checkbox:not([data-state="unchecked"]) { background: var(--pk-accent); border-color: var(--pk-accent); }
.pk-checkbox:focus-visible { outline: var(--pk-focus-ring); outline-offset: var(--pk-focus-offset); }
.pk-checkbox:disabled { background: transparent; border-color: var(--pk-line); color: var(--pk-line-strong); cursor: not-allowed; }
.pk-checkbox-mark { display: flex; animation: pk-pop var(--pk-dur-fast) var(--pk-ease-out); }
.pk-checkbox-mark svg { width: 15px; height: 15px; }
</style>
