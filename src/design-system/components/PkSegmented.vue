<script setup>
/* Two to four short choices that are all worth seeing. Arrow keys move between them. */
import { computed } from 'vue'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'

const props = defineProps({
  label: { type: String, required: true },
  /** [{ value, label, disabled? }] */
  options: { type: Array, required: true },
  showLabel: Boolean,
  disabled: Boolean
})
const model = defineModel({ type: [String, Number], default: undefined })
const index = computed(() => props.options.findIndex(option => option.value === model.value))
</script>
<template>
  <div class="pk-field">
    <span v-if="showLabel" class="pk-field-label" aria-hidden="true">{{ label }}</span>
    <RadioGroupRoot v-model="model" class="pk-segmented" orientation="horizontal" :aria-label="label" :disabled="disabled" :style="{ '--_count': options.length, '--_index': index }">
      <span v-if="index >= 0" class="pk-segmented-thumb" aria-hidden="true"/>
      <RadioGroupItem v-for="option in options" :key="option.value" class="pk-segmented-item" :value="option.value" :disabled="option.disabled">{{ option.label }}</RadioGroupItem>
    </RadioGroupRoot>
  </div>
</template>
<style>
.pk-segmented {
  position: relative; display: grid; grid-template-columns: repeat(var(--_count), minmax(0, 1fr)); min-height: var(--pk-control-md); padding: 3px;
  border-radius: var(--pk-radius-md); background: var(--pk-surface-sunken); box-shadow: inset 0 0 0 1px var(--pk-line);
}
.pk-segmented-thumb {
  position: absolute; inset-block: 3px; inset-inline-start: 3px; width: calc((100% - 6px) / var(--_count)); translate: calc(100% * var(--_index));
  border-radius: 5px; background: var(--pk-surface-raised); box-shadow: inset 0 0 0 1.5px var(--pk-accent), var(--pk-shadow-control); transition: translate var(--pk-spring-dur) var(--pk-spring);
}
.pk-segmented-item {
  position: relative; min-width: 0; padding: 0 var(--pk-space-3); border: 0; border-radius: 5px; background: none; color: var(--pk-ink-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font: var(--pk-weight-medium) var(--pk-text-md)/1.2 var(--pk-font); cursor: pointer; transition: color var(--pk-dur-fast) var(--pk-ease);
}
.pk-segmented-item[data-state="checked"] { color: var(--pk-ink); }
@media (hover: hover) { .pk-segmented-item:not(:disabled):hover { color: var(--pk-ink); } }
.pk-segmented-item:focus-visible { outline: var(--pk-focus-ring); outline-offset: 0; }
.pk-segmented-item:disabled { color: var(--pk-line-strong); cursor: not-allowed; }
@media (max-width: 480px) { .pk-segmented-item { padding-inline: 4px; font-size: var(--pk-text-sm); } }
</style>
