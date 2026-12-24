<script setup>
/* The one button. Each role fills in the same few custom properties, and loading keeps the width.
 *   primary    the likeliest next step; one per region
 *   tonal      an affirmative action that repeats (one per row, per card)
 *   secondary  anything beside a primary, and every Cancel
 *   ghost      tertiary: close, reset, quiet helpers
 *   danger     only the step that confirms something that cannot be undone; what opens it is ghost or secondary with `destructive` */
import PkSpinner from './PkSpinner.vue'

defineProps({
  variant: { type: String, default: 'secondary', validator: v => ['primary', 'tonal', 'secondary', 'ghost', 'danger'].includes(v) },
  size: { type: String, default: 'md', validator: v => ['sm', 'md', 'lg'].includes(v) },
  icon: { type: [Object, Function], default: null },
  destructive: Boolean,
  loading: Boolean,
  disabled: Boolean,
  block: Boolean,
  type: { type: String, default: 'button' }
})
</script>
<template>
  <button
    class="pk-button" :class="[`pk-button--${variant}`, `pk-button--${size}`, { 'pk-button--destructive': destructive, 'pk-button--block': block }]"
    :type="type" :disabled="disabled" :aria-disabled="loading || undefined" :aria-busy="loading || undefined"
    @click.capture="event => loading && event.stopImmediatePropagation()"
  >
    <span class="pk-button-content"><component :is="icon" v-if="icon" aria-hidden="true"/><slot/></span>
    <PkSpinner v-if="loading" class="pk-button-spinner"/>
  </button>
</template>
<style>
.pk-button {
  --_bg: transparent; --_bg-hover: var(--pk-hover); --_bg-press: var(--pk-press); --_fg: var(--pk-ink); --_edge: transparent;
  position: relative; display: inline-flex; align-items: center; justify-content: center; flex: none;
  min-height: var(--pk-control-md); padding: 0 var(--pk-space-4); margin: 0;
  border: var(--pk-border) solid var(--_edge); border-radius: var(--pk-radius-md);
  background: var(--_bg); color: var(--_fg);
  font: var(--pk-weight-medium) var(--pk-text-md)/1.2 var(--pk-font); text-align: center;
  cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  transition: background-color var(--pk-dur-fast) var(--pk-ease), border-color var(--pk-dur-fast) var(--pk-ease), scale var(--pk-dur-fast) var(--pk-ease-out);
}
.pk-button-content { display: inline-flex; align-items: center; justify-content: center; gap: var(--pk-space-2); min-width: 0; }
.pk-button svg { flex: none; width: 1.2em; height: 1.2em; }
.pk-button--sm { min-height: var(--pk-control-sm); padding: 0 var(--pk-space-3); font-size: var(--pk-text-sm); }
.pk-button--lg { min-height: var(--pk-control-lg); padding: 0 var(--pk-space-5); font-size: var(--pk-text-lg); }
.pk-button--block { display: flex; width: 100%; }

.pk-button--primary { --_bg: var(--pk-accent); --_bg-hover: var(--pk-accent-hover); --_bg-press: var(--pk-accent-press); --_fg: var(--pk-on-accent); }
.pk-button--tonal {
  --_bg: var(--pk-accent-tint); --_fg: var(--pk-accent); --_edge: color-mix(in srgb, var(--pk-accent) 34%, transparent);
  --_bg-hover: color-mix(in srgb, var(--pk-accent) 8%, var(--pk-accent-tint)); --_bg-press: var(--pk-surface-sunken);
}
.pk-button--secondary { --_bg: var(--pk-surface-raised); --_edge: var(--pk-line-strong); box-shadow: var(--pk-shadow-control);
  --_bg-hover: color-mix(in srgb, var(--pk-ink) 7%, var(--pk-surface-raised)); --_bg-press: var(--pk-surface-sunken); }
.pk-button--danger { --_bg: var(--pk-danger); --_fg: var(--pk-on-danger);
  --_bg-hover: color-mix(in srgb, var(--pk-danger) 88%, var(--pk-ink)); --_bg-press: color-mix(in srgb, var(--pk-danger) 84%, var(--pk-canvas)); }
.pk-button--destructive { --_fg: var(--pk-danger); }

@media (hover: hover) { .pk-button:not(:disabled, [aria-disabled="true"]):hover { background: var(--_bg-hover); } }
.pk-button:not(:disabled, [aria-disabled="true"]):active { background: var(--_bg-press); scale: .975; transition-duration: var(--pk-dur-press); }
.pk-button:focus-visible { outline: var(--pk-focus-ring); outline-offset: var(--pk-focus-offset); }
.pk-button:disabled { --_bg: var(--pk-surface-sunken); --_edge: var(--pk-line); --_fg: var(--pk-line-strong); box-shadow: none; cursor: not-allowed; }
.pk-button--ghost:disabled { --_bg: transparent; --_edge: transparent; }

/* Waiting: the words stay, so the width does, and the spinner takes over only if the wait is long enough to notice. */
.pk-button[aria-busy="true"] { cursor: progress; }
.pk-button[aria-busy="true"] .pk-button-content { animation: pk-hide var(--pk-dur-fast) 150ms forwards; }
.pk-button-spinner { position: absolute; animation: pk-show var(--pk-dur-fast) 150ms backwards; }
@keyframes pk-hide { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .pk-button:active { scale: none !important; } }
</style>
