<script setup>
/* One line of text, or several with `rows` (custom CSS for the background, notes). */
import PkField from './PkField.vue'

defineOptions({ inheritAttrs: false })
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  hideLabel: Boolean,
  disabled: Boolean,
  code: Boolean,
  rows: { type: Number, default: 0 }
})
const model = defineModel({ type: String, default: '' })
</script>
<template>
  <PkField v-slot="{ control }" v-bind="{ label, hint, error, hideLabel, disabled }">
    <textarea v-if="rows" v-model="model" class="pk-box pk-text-area" :class="{ 'pk-text--code': code }" :rows="rows" :disabled="disabled"
              :spellcheck="!code" v-bind="{ ...$attrs, ...control }"/>
    <input v-else v-model="model" class="pk-box" :class="{ 'pk-text--code': code }" type="text" :disabled="disabled" :spellcheck="!code"
           v-bind="{ ...$attrs, ...control }">
  </PkField>
</template>
<style>
.pk-text-area { display: block; padding-block: 9px; resize: vertical; }
.pk-box.pk-text--code { font-family: var(--pk-font-code); font-size: var(--pk-text-sm); }
</style>
