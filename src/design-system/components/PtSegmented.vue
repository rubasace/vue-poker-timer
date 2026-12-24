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
  <div class="pt-field">
    <span v-if="showLabel" class="pt-field-label" aria-hidden="true">{{ label }}</span>
    <RadioGroupRoot v-model="model" class="pt-segmented" orientation="horizontal" :aria-label="label" :disabled="disabled" :style="{ '--_count': options.length, '--_index': index }">
      <span v-if="index >= 0" class="pt-segmented-thumb" aria-hidden="true"/>
      <RadioGroupItem v-for="option in options" :key="option.value" class="pt-segmented-item" :value="option.value" :disabled="option.disabled">{{ option.label }}</RadioGroupItem>
    </RadioGroupRoot>
  </div>
</template>
<style>
.pt-segmented {
  position: relative; display: grid; grid-template-columns: repeat(var(--_count), minmax(0, 1fr)); min-height: var(--pt-control-md); padding: 3px;
  border-radius: var(--pt-radius-md); background: var(--pt-surface-sunken); box-shadow: inset 0 0 0 1px var(--pt-line);
}
.pt-segmented-thumb {
  position: absolute; inset-block: 3px; inset-inline-start: 3px; width: calc((100% - 6px) / var(--_count)); translate: calc(100% * var(--_index));
  border-radius: 5px; background: var(--pt-surface-raised); box-shadow: inset 0 0 0 1.5px var(--pt-accent), var(--pt-shadow-control); transition: translate var(--pt-spring-dur) var(--pt-spring);
}
.pt-segmented-item {
  position: relative; min-width: 0; padding: 0 var(--pt-space-3); border: 0; border-radius: 5px; background: none; color: var(--pt-ink-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font: var(--pt-weight-medium) var(--pt-text-md)/1.2 var(--pt-font); cursor: pointer; transition: color var(--pt-dur-fast) var(--pt-ease);
}
.pt-segmented-item[data-state="checked"] { color: var(--pt-ink); }
@media (hover: hover) { .pt-segmented-item:not(:disabled):hover { color: var(--pt-ink); } }
.pt-segmented-item:focus-visible { outline: var(--pt-focus-ring); outline-offset: 0; }
.pt-segmented-item:disabled { color: var(--pt-line-strong); cursor: not-allowed; }
@media (max-width: 480px) { .pt-segmented-item { padding-inline: 4px; font-size: var(--pt-text-sm); } }
</style>
