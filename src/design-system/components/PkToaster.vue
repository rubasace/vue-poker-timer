<script setup>
/* Says that something was done, without taking the focus. Mounted once. F8 moves to it from anywhere; hovering or focusing it holds the
 * time. Bottom centre, away from the clock and within a thumb's reach. While a dialog is open they are drawn in it: see dock.js.
 * Three at a time: the others are a count that opens them all, as F8 does, until the focus leaves. */
import { computed, nextTick, ref } from 'vue'
import { ToastAction, ToastClose, ToastDescription, ToastProvider, ToastRoot, ToastTitle, ToastViewport } from 'reka-ui'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '@lucide/vue'
import { topDock } from './dock.js'
import { dismiss, onTop, toasts } from './toast.js'

const icons = { positive: CircleCheck, warning: TriangleAlert, danger: CircleAlert }
const list = ref(null)
const unfolded = ref(false)
const drawn = computed(() => unfolded.value ? toasts : onTop(toasts))
const folded = computed(() => toasts.length - drawn.value.length)
const isFolded = toast => !drawn.value.includes(toast)
const byKeyboard = el => el.matches(':focus-visible')
let from = null

async function enter({ target, relatedTarget }) {
  const el = list.value.$el
  if (!el.contains(relatedTarget)) from = relatedTarget
  // Not for a press on one of them: it would move under the finger.
  if (unfolded.value || !(target === el || byKeyboard(target))) return
  unfolded.value = true
  await nextTick()
  el.scrollTop = el.scrollHeight
}
function leave({ relatedTarget }) {
  if (!list.value?.$el.contains(relatedTarget)) unfolded.value = false
}
/* Once: a double click still finds the button while the notice leaves. */
function act(toast) {
  if (toast.used) return
  toast.used = true
  toast.action.run()
}
function back() {
  const el = list.value.$el
  const to = from?.isConnected && from !== document.body ? from : el.closest('.pk-dialog')
  if (to) to.focus()
  else document.activeElement.blur()
}
/* Escape is for the notices while the focus is in them, never for the dialog they are drawn in: it would close, draft and all. On one of
 * them it takes it away, which is Reka's doing; either way the focus goes back. */
let escaping = false
function escape(event) {
  if (event.target.closest('.pk-toast')) {
    escaping = true
    setTimeout(() => escaping = false)
    return
  }
  event.stopPropagation()
  back()
}
/* The one with the focus is going. Whoever closes it with its button stays with the others, and after the last one goes back to where they
 * were; left alone, the focus would fall on the page, or on the frame of the dialog. */
function close(toast) {
  const el = list.value?.$el
  const active = document.activeElement
  dismiss(toast.id)
  if (!el?.contains(active)) return
  if (!escaping && toasts.some(other => other.open) && byKeyboard(active)) el.focus()
  else back()
}
</script>
<template>
  <ToastProvider label="Notice" swipe-direction="down">
    <ToastRoot
      v-for="toast in toasts" :key="toast.id" class="pk-toast" :class="[toast.tone && `pk-toast--${toast.tone}`, { 'pk-toast--folded': isFolded(toast) }]" :open="toast.open"
      :duration="isFolded(toast) ? Infinity : toast.duration"
      :type="toast.tone === 'danger' ? 'foreground' : 'background'" @update:open="open => open || close(toast)"
    >
      <component :is="icons[toast.tone] ?? Info" class="pk-toast-icon" aria-hidden="true"/>
      <div class="pk-toast-words">
        <ToastTitle class="pk-toast-title">{{ toast.title }}</ToastTitle>
        <ToastDescription v-if="toast.description" class="pk-toast-description">{{ toast.description }}</ToastDescription>
      </div>
      <ToastAction v-if="toast.action" class="pk-button pk-button--secondary pk-button--sm" :alt-text="toast.action.label" @click="act(toast)">{{ toast.action.label }}</ToastAction>
      <ToastClose class="pk-button pk-button--ghost pk-button--sm pk-icon-button" aria-label="Dismiss"><X aria-hidden="true"/></ToastClose>
    </ToastRoot>
    <Teleport :to="topDock ?? 'body'"><ToastViewport ref="list" class="pk-toaster" @focusin="enter" @focusout="leave" @keydown.esc.capture="escape">
      <li v-if="folded" class="pk-toaster-more"><button type="button" class="pk-button pk-button--secondary pk-button--sm" tabindex="-1" @click="list.$el.focus()">{{ folded }} more</button></li>
    </ToastViewport></Teleport>
  </ToastProvider>
</template>
<style>
.pk-toaster { position: fixed; z-index: var(--pk-z-toast); inset: auto 0 0; display: flex; flex-direction: column; align-items: center; gap: var(--pk-space-2); margin: 0; padding: var(--pk-space-4); padding-bottom: max(var(--pk-space-4), env(safe-area-inset-bottom)); list-style: none; pointer-events: none; outline: 0; max-height: 70dvh; overflow-y: auto; scrollbar-width: none; }
/* On a phone a dialog is a sheet with its buttons at the bottom: the notices go over the other end. */
@media (max-width: 600px) { .pk-dialog .pk-toaster { inset: 0 0 auto; } }
.pk-toaster-more { flex: none; pointer-events: auto; }
.pk-toast {
  --_tone: var(--pk-ink-muted);
  display: flex; align-items: center; flex: none; gap: var(--pk-space-3); width: min(480px, 100%); padding: var(--pk-space-3) var(--pk-space-2) var(--pk-space-3) var(--pk-space-4); pointer-events: auto;
  border: var(--pk-border) solid var(--pk-line-strong); border-radius: var(--pk-radius-lg); background: var(--pk-surface-raised); color: var(--pk-ink); box-shadow: var(--pk-shadow-float);
  font: var(--pk-weight-regular) var(--pk-text-md)/1.4 var(--pk-font); animation: pk-rise var(--pk-dur-enter) var(--pk-ease-out);
}
.pk-toast--folded { display: none; }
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
