<script setup>
/* The one button. The role hierarchy, the recipe of custom properties each role fills in, and loading that keeps the width are
 * adapted from Sidevoice (ui/primitives/Button.tsx, ui/styles/components.css; Copyright 2026 Ruben Pahino, Apache-2.0) and
 * rewritten for Vue: see ../NOTICE.md.
 *   primary    the likeliest next step; one per region
 *   tonal      an affirmative action that repeats (one per row, per card)
 *   secondary  anything beside a primary, and every Cancel
 *   ghost      tertiary: close, reset, quiet helpers
 *   danger     only the step that confirms something that cannot be undone; what opens it is ghost or secondary with `destructive` */
import PtSpinner from './PtSpinner.vue'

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
    class="pt-button" :class="[`pt-button--${variant}`, `pt-button--${size}`, { 'pt-button--destructive': destructive, 'pt-button--block': block }]"
    :type="type" :disabled="disabled" :aria-disabled="loading || undefined" :aria-busy="loading || undefined"
    @click.capture="event => loading && event.stopImmediatePropagation()"
  >
    <span class="pt-button-content"><component :is="icon" v-if="icon" aria-hidden="true"/><slot/></span>
    <PtSpinner v-if="loading" class="pt-button-spinner"/>
  </button>
</template>
<style>
.pt-button {
  --_bg: transparent; --_bg-hover: var(--pt-hover); --_bg-press: var(--pt-press); --_fg: var(--pt-ink); --_edge: transparent;
  position: relative; display: inline-flex; align-items: center; justify-content: center; flex: none;
  min-height: var(--pt-control-md); padding: 0 var(--pt-space-4); margin: 0;
  border: var(--pt-border) solid var(--_edge); border-radius: var(--pt-radius-md);
  background: var(--_bg); color: var(--_fg);
  font: var(--pt-weight-medium) var(--pt-text-md)/1.2 var(--pt-font); text-align: center;
  cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  transition: background-color var(--pt-dur-fast) var(--pt-ease), border-color var(--pt-dur-fast) var(--pt-ease), scale var(--pt-dur-fast) var(--pt-ease-out);
}
.pt-button-content { display: inline-flex; align-items: center; justify-content: center; gap: var(--pt-space-2); min-width: 0; }
.pt-button svg { flex: none; width: 1.2em; height: 1.2em; }
.pt-button--sm { min-height: var(--pt-control-sm); padding: 0 var(--pt-space-3); font-size: var(--pt-text-sm); }
.pt-button--lg { min-height: var(--pt-control-lg); padding: 0 var(--pt-space-5); font-size: var(--pt-text-lg); }
.pt-button--block { display: flex; width: 100%; }

.pt-button--primary { --_bg: var(--pt-accent); --_bg-hover: var(--pt-accent-hover); --_bg-press: var(--pt-accent-press); --_fg: var(--pt-on-accent); }
.pt-button--tonal {
  --_bg: var(--pt-accent-tint); --_fg: var(--pt-accent); --_edge: color-mix(in srgb, var(--pt-accent) 34%, transparent);
  --_bg-hover: color-mix(in srgb, var(--pt-accent) 8%, var(--pt-accent-tint)); --_bg-press: var(--pt-surface-sunken);
}
.pt-button--secondary { --_bg: var(--pt-surface-raised); --_edge: var(--pt-line-strong); box-shadow: var(--pt-shadow-control);
  --_bg-hover: color-mix(in srgb, var(--pt-ink) 7%, var(--pt-surface-raised)); --_bg-press: var(--pt-surface-sunken); }
.pt-button--danger { --_bg: var(--pt-danger); --_fg: var(--pt-on-danger);
  --_bg-hover: color-mix(in srgb, var(--pt-danger) 88%, var(--pt-ink)); --_bg-press: color-mix(in srgb, var(--pt-danger) 84%, var(--pt-canvas)); }
.pt-button--destructive { --_fg: var(--pt-danger); }

@media (hover: hover) { .pt-button:not(:disabled, [aria-disabled="true"]):hover { background: var(--_bg-hover); } }
.pt-button:not(:disabled, [aria-disabled="true"]):active { background: var(--_bg-press); scale: .975; transition-duration: var(--pt-dur-press); }
.pt-button:focus-visible { outline: var(--pt-focus-ring); outline-offset: var(--pt-focus-offset); }
.pt-button:disabled { --_bg: var(--pt-surface-sunken); --_edge: var(--pt-line); --_fg: var(--pt-line-strong); box-shadow: none; cursor: not-allowed; }
.pt-button--ghost:disabled { --_bg: transparent; --_edge: transparent; }

/* Waiting: the words stay, so the width does, and the spinner takes over only if the wait is long enough to notice. */
.pt-button[aria-busy="true"] { cursor: progress; }
.pt-button[aria-busy="true"] .pt-button-content { animation: pt-hide var(--pt-dur-fast) 150ms forwards; }
.pt-button-spinner { position: absolute; animation: pt-show var(--pt-dur-fast) 150ms backwards; }
@keyframes pt-hide { to { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .pt-button:active { scale: none !important; } }
</style>
