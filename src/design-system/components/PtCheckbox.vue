<script setup>
/* A choice that takes effect with the rest of a form, or one of several that can be ticked together (what to export). For something
 * that turns on at once, use PtSwitch. With `value`, v-model is the array of ticked values. */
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
  <div class="pt-choice" :data-disabled="disabled || undefined">
    <CheckboxRoot :id="id" v-model="checked" class="pt-checkbox" :disabled="disabled" :aria-describedby="hint ? `${id}-hint` : undefined">
      <CheckboxIndicator class="pt-checkbox-mark"><component :is="indeterminate ? Minus : Check" :stroke-width="3.2" aria-hidden="true"/></CheckboxIndicator>
    </CheckboxRoot>
    <div class="pt-choice-words">
      <label class="pt-choice-label" :for="id">{{ label }}</label>
      <p v-if="hint" :id="`${id}-hint`" class="pt-choice-hint">{{ hint }}</p>
    </div>
  </div>
</template>
<style>
.pt-choice { display: flex; align-items: flex-start; gap: 10px; min-width: 0; font: var(--pt-weight-regular) var(--pt-text-md)/1.45 var(--pt-font); color: var(--pt-ink); }
.pt-choice-label { cursor: pointer; }
.pt-choice-hint { margin: 0; font-size: var(--pt-text-sm); color: var(--pt-ink-muted); }
/* Its hint keeps its colour: it is where the reason is. */
.pt-choice[data-disabled] .pt-choice-label { color: var(--pt-line-strong); cursor: not-allowed; }
.pt-checkbox {
  position: relative; flex: none; display: grid; place-items: center; width: 20px; height: 20px; margin: 1px 0 0; padding: 0;
  border: 1.5px solid var(--pt-line-strong); border-radius: var(--pt-radius-sm); background: var(--pt-surface-sunken); color: var(--pt-on-accent); cursor: pointer;
  transition: background-color var(--pt-dur-fast) var(--pt-ease), border-color var(--pt-dur-fast) var(--pt-ease);
}
.pt-checkbox::after { content: ""; position: absolute; inset: -12px; }
.pt-checkbox:not([data-state="unchecked"]) { background: var(--pt-accent); border-color: var(--pt-accent); }
.pt-checkbox:focus-visible { outline: var(--pt-focus-ring); outline-offset: var(--pt-focus-offset); }
.pt-checkbox:disabled { background: transparent; border-color: var(--pt-line); color: var(--pt-line-strong); cursor: not-allowed; }
.pt-checkbox-mark { display: flex; animation: pt-pop var(--pt-dur-fast) var(--pt-ease-out); }
.pt-checkbox-mark svg { width: 15px; height: 15px; }
</style>
