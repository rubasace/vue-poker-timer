<script setup>
/* Says that something was done, without taking the focus. Mounted once. F8 moves to it from anywhere; hovering or focusing it holds the
 * time. Bottom centre, away from the clock and within a thumb's reach. While a dialog is open they are drawn in it: see dock.js. */
import { ref } from 'vue'
import { ToastAction, ToastClose, ToastDescription, ToastProvider, ToastRoot, ToastTitle, ToastViewport } from 'reka-ui'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '@lucide/vue'
import { topDock } from './dock.js'
import { toasts } from './toast.js'

const icons = { positive: CircleCheck, warning: TriangleAlert, danger: CircleAlert }
const list = ref(null)
let from = null
/* Whoever comes with F8 goes back to where they were once there is nothing left to answer. */
function enter({ relatedTarget }) {
  if (!list.value.$el.contains(relatedTarget)) from = relatedTarget
}
function close(toast) {
  toast.open = false
  setTimeout(() => {
    const i = toasts.indexOf(toast)
    if (i >= 0) toasts.splice(i, 1)
    if (!toasts.length && list.value?.$el.contains(document.activeElement)) from?.isConnected && from.focus()
  }, 200)
}
</script>
<template>
  <ToastProvider label="Notice" swipe-direction="down">
    <ToastRoot
      v-for="toast in toasts" :key="toast.id" class="pk-toast" :class="toast.tone && `pk-toast--${toast.tone}`" :open="toast.open" :duration="toast.duration"
      :type="toast.tone === 'danger' ? 'foreground' : 'background'" @update:open="open => open || close(toast)"
    >
      <component :is="icons[toast.tone] ?? Info" class="pk-toast-icon" aria-hidden="true"/>
      <div class="pk-toast-words">
        <ToastTitle class="pk-toast-title">{{ toast.title }}</ToastTitle>
        <ToastDescription v-if="toast.description" class="pk-toast-description">{{ toast.description }}</ToastDescription>
      </div>
      <ToastAction v-if="toast.action" class="pk-button pk-button--secondary pk-button--sm" :alt-text="toast.action.label" @click="toast.action.run()">{{ toast.action.label }}</ToastAction>
      <ToastClose class="pk-button pk-button--ghost pk-button--sm pk-icon-button" aria-label="Dismiss"><X aria-hidden="true"/></ToastClose>
    </ToastRoot>
    <Teleport :to="topDock ?? 'body'"><ToastViewport ref="list" class="pk-toaster" @focusin="enter"/></Teleport>
  </ToastProvider>
</template>
<style>
.pk-toaster { position: fixed; z-index: var(--pk-z-toast); inset: auto 0 0; display: flex; flex-direction: column; align-items: center; gap: var(--pk-space-2); margin: 0; padding: var(--pk-space-4); padding-bottom: max(var(--pk-space-4), env(safe-area-inset-bottom)); list-style: none; pointer-events: none; outline: 0; max-height: 70dvh; overflow-y: auto; scrollbar-width: none; }
/* On a phone a dialog is a sheet with its buttons at the bottom: the notices go over the other end. */
@media (max-width: 600px) { .pk-dialog .pk-toaster { inset: 0 0 auto; } }
.pk-toast {
  --_tone: var(--pk-ink-muted);
  display: flex; align-items: center; flex: none; gap: var(--pk-space-3); width: min(480px, 100%); padding: var(--pk-space-3) var(--pk-space-2) var(--pk-space-3) var(--pk-space-4); pointer-events: auto;
  border: var(--pk-border) solid var(--pk-line-strong); border-radius: var(--pk-radius-lg); background: var(--pk-surface-raised); color: var(--pk-ink); box-shadow: var(--pk-shadow-float);
  font: var(--pk-weight-regular) var(--pk-text-md)/1.4 var(--pk-font); animation: pk-rise var(--pk-dur-enter) var(--pk-ease-out);
}
.pk-toast:focus-visible { outline: var(--pk-focus-ring); outline-offset: var(--pk-focus-offset); }
.pk-toaster:focus-visible > .pk-toast:last-child { outline: var(--pk-focus-ring); outline-offset: var(--pk-focus-offset); }
.pk-toast[data-state="closed"] { animation: pk-leave var(--pk-dur-exit) var(--pk-ease-in) forwards; }
.pk-toast[data-swipe="move"] { translate: 0 var(--reka-toast-swipe-move-y); }
.pk-toast--positive { --_tone: var(--pk-positive); }
.pk-toast--warning { --_tone: var(--pk-warning); }
.pk-toast--danger { --_tone: var(--pk-danger); }
.pk-toast-icon { flex: none; width: 22px; height: 22px; color: var(--_tone); }
.pk-toast-words { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.pk-toast-title { font-weight: var(--pk-weight-medium); }
.pk-toast-description { font-size: var(--pk-text-sm); color: var(--pk-ink-muted); }
@media (prefers-reduced-motion: reduce) { .pk-toast { animation-name: pk-show; } }
</style>
