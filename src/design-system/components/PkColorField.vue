<script setup>
/* A colour that sits over a theme's own. The swatch is the system's picker (keyboard, eyedropper and all), the hex can be typed or pasted,
 * and when it differs from the theme there is a way back. `warning` says when it will be hard to read. */
import { ref, useId, watch } from 'vue'
import { RotateCcw, TriangleAlert } from '@lucide/vue'
import PkIconButton from './PkIconButton.vue'
import { toHex } from '../theme/color.js'

const props = defineProps({
  label: { type: String, required: true },
  /** The theme's own colour, shown while nothing is chosen. */
  fallback: { type: String, default: '#000000' },
  warning: { type: String, default: '' },
  disabled: Boolean
})
/** Null: the theme's own. */
const model = defineModel({ type: String, default: null })
const id = useId()
const typed = ref('')
watch([model, () => props.fallback], () => typed.value = toHex(model.value) ?? toHex(props.fallback) ?? '', { immediate: true })

function commit() {
  const color = toHex(typed.value)
  if (color && color !== (toHex(model.value) ?? toHex(props.fallback))) model.value = color
  typed.value = toHex(model.value) ?? toHex(props.fallback) ?? ''
}
</script>
<template>
  <div class="pk-field pk-color" role="group" :aria-labelledby="`${id}-label`" :data-disabled="disabled || undefined">
    <label :id="`${id}-label`" class="pk-field-label" :for="id">{{ label }}</label>
    <div class="pk-color-row">
      <div class="pk-box pk-color-box" :data-disabled="disabled || undefined">
        <input type="color" class="pk-color-swatch" :value="toHex(model) ?? toHex(fallback)" :disabled="disabled" :aria-label="`Pick: ${label}`" @input="event => model = event.target.value">
        <input :id="id" v-model="typed" type="text" spellcheck="false" autocomplete="off" maxlength="9" :disabled="disabled" :aria-describedby="warning ? `${id}-note` : undefined" @change="commit">
      </div>
      <PkIconButton v-if="model" :icon="RotateCcw" :label="`Back to the theme: ${label}`" :disabled="disabled" @click="model = null"/>
    </div>
    <p v-if="warning" :id="`${id}-note`" class="pk-field-note pk-color-warning"><TriangleAlert aria-hidden="true"/><span class="pk-field-note-text">{{ warning }}</span></p>
  </div>
</template>
<style>
.pk-color-row { display: flex; align-items: center; gap: var(--pk-space-1); }
.pk-color-box { gap: 10px; padding-inline-start: 7px; }
.pk-box .pk-color-swatch { flex: none; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; appearance: none; }
.pk-color-swatch::-webkit-color-swatch-wrapper { padding: 0; }
.pk-color-swatch::-webkit-color-swatch { border: 1.5px solid var(--pk-line-strong); border-radius: 50%; }
.pk-color-swatch::-moz-color-swatch { border: 1.5px solid var(--pk-line-strong); border-radius: 50%; }
.pk-color-swatch:focus-visible { outline: var(--pk-focus-ring); outline-offset: 1px; }
.pk-color-swatch:disabled { opacity: .4; cursor: not-allowed; }
.pk-color-warning svg { color: var(--pk-warning); }
</style>
