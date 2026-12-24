<script setup>
/* A label, what it names, and one line under it: a hint, or the error in its place. The control gets its id and what describes it
 * through the slot. Text, number, select, colour and file fields already contain one. */
import { computed, useId } from 'vue'
import { CircleAlert } from '@lucide/vue'

const props = defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  hideLabel: Boolean,
  disabled: Boolean
})
const id = useId()
const control = computed(() => ({
  id,
  'aria-describedby': props.error || props.hint ? `${id}-note` : undefined,
  'aria-invalid': props.error ? true : undefined
}))
</script>
<template>
  <div class="pk-field" :data-disabled="disabled || undefined">
    <label :id="`${id}-label`" :for="id" :class="hideLabel ? 'pk-sr' : 'pk-field-label'">{{ label }}</label>
    <slot :control="control" :label-id="`${id}-label`"/>
    <p v-if="error || hint" :id="`${id}-note`" class="pk-field-note" :class="{ 'pk-field-note--error': error }">
      <CircleAlert v-if="error" aria-hidden="true"/><span class="pk-field-note-text">{{ error || hint }}</span>
    </p>
  </div>
</template>
<style>
.pk-field { display: grid; align-content: start; gap: 6px; min-width: 0; font: var(--pk-weight-regular) var(--pk-text-md)/1.45 var(--pk-font); color: var(--pk-ink); }
.pk-field-label { font-size: var(--pk-text-sm); font-weight: var(--pk-weight-medium); }
.pk-field[data-disabled] .pk-field-label { color: var(--pk-ink-muted); }
.pk-field-note { display: flex; gap: 6px; margin: 0; font-size: var(--pk-text-sm); color: var(--pk-ink-muted); }
.pk-field-note--error { color: var(--pk-danger); }
.pk-field-note svg { flex: none; width: 1.15em; height: 1.15em; margin-top: .15em; }

/* The box every field shares: PkTextField, PkNumberField, PkSelect, PkColorField. */
.pk-box {
  display: flex; align-items: center; width: 100%; min-width: 0; min-height: var(--pk-control-md); margin: 0; padding: 0 var(--pk-space-3);
  border: var(--pk-border) solid var(--pk-line-strong); border-radius: var(--pk-radius-md);
  background: var(--pk-surface-sunken); color: var(--pk-ink);
  font: var(--pk-weight-regular) var(--pk-text-md)/1.45 var(--pk-font); font-variant-numeric: tabular-nums;
  transition: border-color var(--pk-dur-fast) var(--pk-ease);
}
[data-pk-theme="one"] .pk-box { background: var(--pk-surface); }
.pk-box::placeholder, .pk-box input::placeholder { color: var(--pk-ink-muted); opacity: 1; }
@media (hover: hover) { .pk-box:not(:disabled, [data-disabled]):hover { border-color: var(--pk-ink-muted); } }
.pk-box:is(:focus-visible, :has(input:not([type="color"]):focus-visible)) { outline: var(--pk-focus-ring); outline-offset: -1px; }
.pk-box:is([aria-invalid="true"], [data-invalid], :has([aria-invalid="true"])) { border-color: var(--pk-danger); }
.pk-box:is(:disabled, [data-disabled]) { border-color: var(--pk-line); background: transparent; color: var(--pk-line-strong); cursor: not-allowed; }
.pk-box input { min-width: 0; flex: 1; width: 100%; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-variant-numeric: inherit; }
</style>
