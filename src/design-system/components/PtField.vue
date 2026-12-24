<script setup>
/* The shared box and the error in the hint's place are adapted from Sidevoice (ui/primitives/Field.tsx, Copyright 2026 Ruben Pahino,
 * Apache-2.0) and changed: see ../NOTICE.md.
 * A label, what it names, and one line under it: a hint, or the error in its place. The control gets its id and what describes it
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
  <div class="pt-field" :data-disabled="disabled || undefined">
    <label :id="`${id}-label`" :for="id" :class="hideLabel ? 'pt-sr' : 'pt-field-label'">{{ label }}</label>
    <slot :control="control" :label-id="`${id}-label`"/>
    <p v-if="error || hint" :id="`${id}-note`" class="pt-field-note" :class="{ 'pt-field-note--error': error }">
      <CircleAlert v-if="error" aria-hidden="true"/><span class="pt-field-note-text">{{ error || hint }}</span>
    </p>
  </div>
</template>
<style>
.pt-field { display: grid; align-content: start; gap: 6px; min-width: 0; font: var(--pt-weight-regular) var(--pt-text-md)/1.45 var(--pt-font); color: var(--pt-ink); }
.pt-field-label { font-size: var(--pt-text-sm); font-weight: var(--pt-weight-medium); }
.pt-field[data-disabled] .pt-field-label { color: var(--pt-ink-muted); }
.pt-field-note { display: flex; gap: 6px; margin: 0; font-size: var(--pt-text-sm); color: var(--pt-ink-muted); }
.pt-field-note--error { color: var(--pt-danger); }
.pt-field-note svg { flex: none; width: 1.15em; height: 1.15em; margin-top: .15em; }

/* The box every field shares: PtTextField, PtNumberField, PtSelect, PtColorField. */
.pt-box {
  display: flex; align-items: center; width: 100%; min-width: 0; min-height: var(--pt-control-md); margin: 0; padding: 0 var(--pt-space-3);
  border: var(--pt-border) solid var(--pt-line-strong); border-radius: var(--pt-radius-md);
  background: var(--pt-surface-sunken); color: var(--pt-ink);
  font: var(--pt-weight-regular) var(--pt-text-md)/1.45 var(--pt-font); font-variant-numeric: tabular-nums;
  transition: border-color var(--pt-dur-fast) var(--pt-ease);
}
[data-pt-theme="one"] .pt-box { background: var(--pt-surface); }
.pt-box::placeholder, .pt-box input::placeholder { color: var(--pt-ink-muted); opacity: 1; }
@media (hover: hover) { .pt-box:not(:disabled, [data-disabled]):hover { border-color: var(--pt-ink-muted); } }
.pt-box:is(:focus-visible, :has(input:not([type="color"]):focus-visible)) { outline: var(--pt-focus-ring); outline-offset: -1px; }
.pt-box:is([aria-invalid="true"], [data-invalid], :has([aria-invalid="true"])) { border-color: var(--pt-danger); }
.pt-box:is(:disabled, [data-disabled]) { border-color: var(--pt-line); background: transparent; color: var(--pt-line-strong); cursor: not-allowed; }
.pt-box input { min-width: 0; flex: 1; width: 100%; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-variant-numeric: inherit; }
</style>
