<script setup>
/* On or off, at once. The thumb is a chip, and it slides on the spring adapted from Sidevoice's switch (see ../NOTICE.md). */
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
  <div class="pt-choice pt-choice--switch" :data-disabled="disabled || undefined">
    <div class="pt-choice-words">
      <label class="pt-choice-label" :for="id">{{ label }}</label>
      <p v-if="hint" :id="`${id}-hint`" class="pt-choice-hint">{{ hint }}</p>
    </div>
    <SwitchRoot :id="id" v-model="model" class="pt-switch" :disabled="disabled" :aria-describedby="hint ? `${id}-hint` : undefined">
      <SwitchThumb class="pt-switch-thumb"/>
    </SwitchRoot>
  </div>
</template>
<style>
.pt-choice--switch { justify-content: space-between; gap: var(--pt-space-4); }
.pt-switch {
  position: relative; flex: none; width: 46px; height: 26px; padding: 0; border: 1.5px solid var(--pt-line-strong); border-radius: var(--pt-radius-round);
  background: var(--pt-surface-sunken); cursor: pointer; transition: background-color var(--pt-dur-fast) var(--pt-ease), border-color var(--pt-dur-fast) var(--pt-ease);
}
.pt-switch::after { content: ""; position: absolute; inset: -10px 0; }
.pt-switch-thumb {
  --_chip: var(--pt-ink-muted); --_track: var(--pt-surface-sunken);
  display: block; width: 19px; height: 19px; margin-inline-start: 2px; border-radius: 50%;
  /* The rim's spots are pressed into the clay, not cut out of it: the outline stays a disc. */
  background: radial-gradient(circle, var(--_chip) 6px, transparent 6.5px), repeating-conic-gradient(from -15deg, color-mix(in srgb, var(--_chip) 62%, var(--_track)) 0 30deg, var(--_chip) 0 90deg);
  transition: translate var(--pt-spring-dur) var(--pt-spring), rotate var(--pt-spring-dur) var(--pt-spring);
}
.pt-switch[data-state="checked"] { background: var(--pt-accent); border-color: var(--pt-accent); }
.pt-switch[data-state="checked"] .pt-switch-thumb { --_chip: var(--pt-on-accent); --_track: var(--pt-accent); translate: 20px; rotate: 135deg; }
.pt-switch:focus-visible { outline: var(--pt-focus-ring); outline-offset: var(--pt-focus-offset); }
.pt-switch:disabled { border-color: var(--pt-line); background: transparent; cursor: not-allowed; }
.pt-switch:disabled .pt-switch-thumb { --_chip: var(--pt-line); }
</style>
