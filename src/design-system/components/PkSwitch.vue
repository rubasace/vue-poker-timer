<script setup>
/* On or off, at once. The thumb is a chip, and it slides on a spring. */
import { useId } from 'vue'
import { SwitchRoot, SwitchThumb } from 'reka-ui'

defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: '' },
  disabled: Boolean
})
const model = defineModel({ type: Boolean, default: false })
const id = useId()
</script>
<template>
  <div class="pk-choice pk-choice--switch" :data-disabled="disabled || undefined">
    <div class="pk-choice-words">
      <label class="pk-choice-label" :for="id">{{ label }}</label>
      <p v-if="hint" :id="`${id}-hint`" class="pk-choice-hint">{{ hint }}</p>
    </div>
    <SwitchRoot :id="id" v-model="model" class="pk-switch" :disabled="disabled" :aria-describedby="hint ? `${id}-hint` : undefined">
      <SwitchThumb class="pk-switch-thumb"/>
    </SwitchRoot>
  </div>
</template>
<style>
.pk-choice--switch { justify-content: space-between; gap: var(--pk-space-4); }
.pk-switch {
  position: relative; flex: none; width: 46px; height: 26px; padding: 0; border: 1.5px solid var(--pk-line-strong); border-radius: var(--pk-radius-round);
  background: var(--pk-surface-sunken); cursor: pointer; transition: background-color var(--pk-dur-fast) var(--pk-ease), border-color var(--pk-dur-fast) var(--pk-ease);
}
.pk-switch::after { content: ""; position: absolute; inset: -10px 0; }
.pk-switch-thumb {
  --_chip: var(--pk-ink-muted); --_track: var(--pk-surface-sunken);
  display: block; width: 19px; height: 19px; margin-inline-start: 2px; border-radius: 50%;
  /* The rim's spots are pressed into the clay, not cut out of it: the outline stays a disc. */
  background: radial-gradient(circle, var(--_chip) 6px, transparent 6.5px), repeating-conic-gradient(from -15deg, color-mix(in srgb, var(--_chip) 62%, var(--_track)) 0 30deg, var(--_chip) 0 90deg);
  transition: translate var(--pk-spring-dur) var(--pk-spring), rotate var(--pk-spring-dur) var(--pk-spring);
}
.pk-switch[data-state="checked"] { background: var(--pk-accent); border-color: var(--pk-accent); }
.pk-switch[data-state="checked"] .pk-switch-thumb { --_chip: var(--pk-on-accent); --_track: var(--pk-accent); translate: 20px; rotate: 135deg; }
.pk-switch:focus-visible { outline: var(--pk-focus-ring); outline-offset: var(--pk-focus-offset); }
.pk-switch:disabled { border-color: var(--pk-line); background: transparent; cursor: not-allowed; }
.pk-switch:disabled .pk-switch-thumb { --_chip: var(--pk-line); }
</style>
