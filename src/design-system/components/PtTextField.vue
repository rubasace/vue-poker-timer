<script setup>
/* One line of text, or several with `rows` (custom CSS for the background, notes). */
import PtField from './PtField.vue'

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
  <PtField v-slot="{ control }" v-bind="{ label, hint, error, hideLabel, disabled }">
    <textarea v-if="rows" v-model="model" class="pt-box pt-text-area" :class="{ 'pt-text--code': code }" :rows="rows" :disabled="disabled"
              :spellcheck="!code" v-bind="{ ...$attrs, ...control }"/>
    <input v-else v-model="model" class="pt-box" :class="{ 'pt-text--code': code }" type="text" :disabled="disabled" :spellcheck="!code"
           v-bind="{ ...$attrs, ...control }">
  </PtField>
</template>
<style>
.pt-text-area { display: block; padding-block: 9px; resize: vertical; }
.pt-box.pt-text--code { font-family: var(--pt-font-code); font-size: var(--pt-text-sm); }
</style>
