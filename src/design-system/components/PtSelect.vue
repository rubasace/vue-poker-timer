<script setup>
/* One of a list too long for PtSegmented (more than four, or long names). Typing finds an option. */
import {
  SelectContent, SelectItem, SelectItemIndicator, SelectItemText, SelectPortal, SelectRoot, SelectTrigger, SelectValue, SelectViewport
} from 'reka-ui'
import { Check, ChevronDown } from '@lucide/vue'
import PtField from './PtField.vue'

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
  <PtField v-slot="{ control }" v-bind="{ label, hint, error, hideLabel, disabled }">
    <SelectRoot v-model="model" :by="by" :disabled="disabled">
      <SelectTrigger class="pt-box pt-select" v-bind="control">
        <SelectValue class="pt-select-value" :placeholder="placeholder"/>
        <ChevronDown class="pt-select-chevron" aria-hidden="true"/>
      </SelectTrigger>
      <SelectPortal>
        <SelectContent class="pt-menu" position="popper" :side-offset="6" :collision-padding="8">
          <SelectViewport class="pt-menu-list">
            <SelectItem v-for="option in options" :key="option.label" class="pt-menu-item" :value="option.value" :disabled="option.disabled">
              <SelectItemText class="pt-menu-text">{{ option.label }}</SelectItemText>
              <span v-if="option.hint" class="pt-menu-hint">{{ option.hint }}</span>
              <SelectItemIndicator class="pt-menu-check"><Check aria-hidden="true"/></SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>
  </PtField>
</template>
<style>
.pt-select { justify-content: space-between; gap: var(--pt-space-2); text-align: start; cursor: pointer; }
.pt-select-value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pt-select[data-placeholder] .pt-select-value { color: var(--pt-ink-muted); }
.pt-select-chevron { flex: none; width: 18px; height: 18px; transition: rotate var(--pt-spring-dur) var(--pt-spring); }
.pt-select[data-state="open"] .pt-select-chevron { rotate: 180deg; }
.pt-menu {
  z-index: var(--pt-z-popover); min-width: var(--reka-select-trigger-width); max-width: min(420px, 94vw); max-height: min(380px, var(--reka-select-content-available-height)); overflow: hidden;
  border: var(--pt-border) solid var(--pt-line); border-radius: var(--pt-radius-lg); background: var(--pt-surface-raised); color: var(--pt-ink); box-shadow: var(--pt-shadow-float);
  font: var(--pt-weight-regular) var(--pt-text-md)/1.4 var(--pt-font);
  transform-origin: var(--reka-select-content-transform-origin); animation: pt-pop var(--pt-dur-base) var(--pt-ease-out);
}
.pt-menu-list { padding: 5px; }
.pt-menu-item { display: flex; align-items: center; gap: var(--pt-space-3); min-height: var(--pt-control-md); padding: 0 36px 0 10px; border-radius: var(--pt-radius-md); outline: 0; cursor: pointer; position: relative; user-select: none; }
.pt-menu-item[data-highlighted] { background: var(--pt-press); box-shadow: inset 0 0 0 1px var(--pt-line-strong); }
.pt-menu-item[data-state="checked"] { font-weight: var(--pt-weight-medium); }
.pt-menu-item[data-disabled] { color: var(--pt-line-strong); cursor: not-allowed; }
.pt-menu-hint { margin-inline-start: auto; font-size: var(--pt-text-sm); color: var(--pt-ink-muted); }
.pt-menu-check { position: absolute; inset-inline-end: 10px; display: flex; color: var(--pt-accent); }
.pt-menu-check svg { width: 18px; height: 18px; }
@media (prefers-reduced-motion: reduce) { .pt-menu { animation-name: pt-show; } }
</style>
