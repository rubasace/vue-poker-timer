<script setup>
/* An icon alone. Its label is required: it is the accessible name and the tooltip. */
import PkTooltip from './PkTooltip.vue'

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
  <component :is="tooltip ? PkTooltip : 'span'" v-bind="tooltip ? { text: label } : { class: 'pk-icon-button-plain' }">
    <button
      type="button" v-bind="$attrs" :aria-label="label" :disabled="disabled" class="pk-button pk-icon-button"
      :class="[`pk-button--${variant}`, `pk-button--${size}`, { 'pk-button--destructive': destructive, 'pk-icon-button--round': round }]"
    ><component :is="icon" aria-hidden="true"/></button>
  </component>
</template>
<style>
.pk-icon-button-plain { display: contents; }
.pk-button.pk-icon-button { width: var(--pk-control-md); padding: 0; }
.pk-button.pk-icon-button svg { width: 1.3em; height: 1.3em; }
.pk-button.pk-icon-button.pk-button--sm { width: var(--pk-control-sm); }
.pk-button.pk-icon-button.pk-button--lg { width: var(--pk-control-lg); }
.pk-button.pk-icon-button--round { border-radius: var(--pk-radius-round); }
</style>
