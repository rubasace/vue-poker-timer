<script setup>
/* One of a list too long for PkSegmented (more than four, or long names). Typing finds an option. */
import {
  SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectPortal, SelectRoot, SelectTrigger, SelectValue, SelectViewport
} from 'reka-ui'
import { Check, ChevronDown } from '@lucide/vue'
import PkField from './PkField.vue'

defineProps({
  label: { type: String, required: true },
  /** [{ value, label, hint?, disabled? }]; a value may be an object, compared with `by`. */
  options: { type: Array, required: true },
  by: { type: [String, Function], default: undefined },
  placeholder: { type: String, default: 'Choose one' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  hideLabel: Boolean,
  disabled: Boolean
})
const model = defineModel({ type: [String, Number, Object], default: undefined })
</script>
<template>
  <PkField v-slot="{ control }" v-bind="{ label, hint, error, hideLabel, disabled }">
    <SelectRoot v-model="model" :by="by" :disabled="disabled">
      <SelectTrigger class="pk-box pk-select" v-bind="control">
        <SelectValue class="pk-select-value" :placeholder="placeholder"/>
        <ChevronDown class="pk-select-chevron" aria-hidden="true"/>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent class="pk-menu" position="popper" :side-offset="6" :collision-padding="8">
          <SelectViewport class="pk-menu-list">
            <SelectItem v-for="option in options" :key="option.label" class="pk-menu-item" :value="option.value" :disabled="option.disabled">
              <SelectItemText class="pk-menu-text">{{ option.label }}</SelectItemText>
              <span v-if="option.hint" class="pk-menu-hint">{{ option.hint }}</span>
              <SelectItemIndicator class="pk-menu-check"><Check aria-hidden="true"/></SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </PkField>
</template>
<style>
.pk-select { justify-content: space-between; gap: var(--pk-space-2); text-align: start; cursor: pointer; }
.pk-select-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pk-select[data-placeholder] .pk-select-value { color: var(--pk-ink-muted); }
.pk-select-chevron { flex: none; width: 18px; height: 18px; transition: rotate var(--pk-spring-dur) var(--pk-spring); }
.pk-select[data-state="open"] .pk-select-chevron { rotate: 180deg; }
.pk-menu {
  z-index: var(--pk-z-popover); min-width: var(--reka-select-trigger-width); max-width: min(420px, 94vw); max-height: min(380px, var(--reka-select-content-available-height)); overflow: hidden;
  border: var(--pk-border) solid var(--pk-line); border-radius: var(--pk-radius-lg); background: var(--pk-surface-raised); color: var(--pk-ink); box-shadow: var(--pk-shadow-float);
  font: var(--pk-weight-regular) var(--pk-text-md)/1.4 var(--pk-font);
  transform-origin: var(--reka-select-content-transform-origin); animation: pk-pop var(--pk-dur-base) var(--pk-ease-out);
}
.pk-menu-list { padding: 5px; }
.pk-menu-item { display: flex; align-items: center; gap: var(--pk-space-3); min-height: var(--pk-control-md); padding: 0 36px 0 10px; border-radius: var(--pk-radius-md); outline: 0; cursor: pointer; position: relative; user-select: none; }
.pk-menu-item[data-highlighted] { background: var(--pk-press); box-shadow: inset 0 0 0 1px var(--pk-line-strong); }
.pk-menu-item[data-state="checked"] { font-weight: var(--pk-weight-medium); }
.pk-menu-item[data-disabled] { color: var(--pk-line-strong); cursor: not-allowed; }
.pk-menu-hint { margin-inline-start: auto; font-size: var(--pk-text-sm); color: var(--pk-ink-muted); }
.pk-menu-check { position: absolute; inset-inline-end: 10px; display: flex; color: var(--pk-accent); }
.pk-menu-check svg { width: 18px; height: 18px; }
@media (prefers-reduced-motion: reduce) { .pk-menu { animation-name: pk-show; } }
</style>
