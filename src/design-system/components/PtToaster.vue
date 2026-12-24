<script setup>
/* Says that something was done, without taking the focus. Mounted once. F8 moves to it from anywhere; hovering or focusing it holds the
 * time. Bottom centre, away from the clock and within a thumb's reach. */
import { ToastAction, ToastClose, ToastDescription, ToastProvider, ToastRoot, ToastTitle, ToastViewport } from 'reka-ui'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '@lucide/vue'
import { toasts } from './toast.js'

const icons = { positive: CircleCheck, warning: TriangleAlert, danger: CircleAlert }
function close(toast) {
  toast.open = false
  setTimeout(() => {
    const i = toasts.indexOf(toast)
    if (i >= 0) toasts.splice(i, 1)
  }, 200)
}
</script>
<template>
  <ToastProvider label="Notice" swipe-direction="down">
    <ToastRoot
      v-for="toast in toasts" :key="toast.id" class="pt-toast" :class="toast.tone && `pt-toast--${toast.tone}`" :open="toast.open" :duration="toast.duration"
      :type="toast.tone === 'danger' ? 'foreground' : 'background'" @update:open="open => open || close(toast)"
    >
      <component :is="icons[toast.tone] ?? Info" class="pt-toast-icon" aria-hidden="true"/>
      <div class="pt-toast-words">
        <ToastTitle class="pt-toast-title">{{ toast.title }}</ToastTitle>
        <ToastDescription v-if="toast.description" class="pt-toast-description">{{ toast.description }}</ToastDescription>
      </div>
      <ToastAction v-if="toast.action" class="pt-button pt-button--secondary pt-button--sm" :alt-text="toast.action.label" @click="toast.action.run()">{{ toast.action.label }}</ToastAction>
      <ToastClose class="pt-button pt-button--ghost pt-button--sm pt-icon-button" aria-label="Dismiss"><X aria-hidden="true"/></ToastClose>
    </ToastRoot>
    <ToastViewport class="pt-toaster"/>
  </ToastProvider>
</template>
<style>
.pt-toaster { position: fixed; z-index: var(--pt-z-toast); inset: auto 0 0; display: flex; flex-direction: column; align-items: center; gap: var(--pt-space-2); margin: 0; padding: var(--pt-space-4); padding-bottom: max(var(--pt-space-4), env(safe-area-inset-bottom)); list-style: none; pointer-events: none; outline: 0; }
.pt-toast {
  --_tone: var(--pt-ink-muted);
  display: flex; align-items: center; gap: var(--pt-space-3); width: min(480px, 100%); padding: var(--pt-space-3) var(--pt-space-2) var(--pt-space-3) var(--pt-space-4); pointer-events: auto;
  border: var(--pt-border) solid var(--pt-line-strong); border-radius: var(--pt-radius-lg); background: var(--pt-surface-raised); color: var(--pt-ink); box-shadow: var(--pt-shadow-float);
  font: var(--pt-weight-regular) var(--pt-text-md)/1.4 var(--pt-font); animation: pt-rise var(--pt-dur-enter) var(--pt-ease-out);
}
.pt-toast:focus-visible { outline: var(--pt-focus-ring); outline-offset: var(--pt-focus-offset); }
.pt-toaster:focus-visible > .pt-toast:last-child { outline: var(--pt-focus-ring); outline-offset: var(--pt-focus-offset); }
.pt-toast[data-state="closed"] { animation: pt-leave var(--pt-dur-exit) var(--pt-ease-in) forwards; }
.pt-toast[data-swipe="move"] { translate: 0 var(--reka-toast-swipe-move-y); }
.pt-toast--positive { --_tone: var(--pt-positive); }
.pt-toast--warning { --_tone: var(--pt-warning); }
.pt-toast--danger { --_tone: var(--pt-danger); }
.pt-toast-icon { flex: none; width: 22px; height: 22px; color: var(--_tone); }
.pt-toast-words { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.pt-toast-title { font-weight: var(--pt-weight-medium); }
.pt-toast-description { font-size: var(--pt-text-sm); color: var(--pt-ink-muted); }
@media (prefers-reduced-motion: reduce) { .pt-toast { animation-name: pt-show; } }
</style>
