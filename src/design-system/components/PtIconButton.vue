<script setup>
/* An icon alone. Its label is required: it is the accessible name and the tooltip. */
import PtTooltip from './PtTooltip.vue'

defineOptions({ inheritAttrs: false })
defineProps({
  icon: { type: [Object, Function], required: true },
  label: { type: String, required: true },
  variant: { type: String, default: 'ghost', validator: v => ['primary', 'tonal', 'secondary', 'ghost'].includes(v) },
  size: { type: String, default: 'md', validator: v => ['sm', 'md', 'lg'].includes(v) },
  destructive: Boolean,
  round: Boolean,
  disabled: Boolean,
  tooltip: { type: Boolean, default: true }
})
</script>
<template>
  <component :is="tooltip ? PtTooltip : 'span'" v-bind="tooltip ? { text: label } : { class: 'pt-icon-button-plain' }">
    <button
      type="button" v-bind="$attrs" :aria-label="label" :disabled="disabled" class="pt-button pt-icon-button"
      :class="[`pt-button--${variant}`, `pt-button--${size}`, { 'pt-button--destructive': destructive, 'pt-icon-button--round': round }]"
    ><component :is="icon" aria-hidden="true"/></button>
  </component>
</template>
<style>
.pt-icon-button-plain { display: contents; }
.pt-button.pt-icon-button { width: var(--pt-control-md); padding: 0; }
.pt-button.pt-icon-button svg { width: 1.3em; height: 1.3em; }
.pt-button.pt-icon-button.pt-button--sm { width: var(--pt-control-sm); }
.pt-button.pt-icon-button.pt-button--lg { width: var(--pt-control-lg); }
.pt-button.pt-icon-button--round { border-radius: var(--pt-radius-round); }
</style>
