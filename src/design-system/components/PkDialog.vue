<script setup>
/* A task that needs the screen for itself: settings, editing a level. Focus goes in, stays in and comes back to what opened it; Escape
 * and the scrim close it. The head and the foot stay while the body scrolls. On a phone it is a sheet from the bottom. For a yes or no, use useConfirm. */
import { useSlots } from 'vue'
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { X } from '@lucide/vue'
import { useDock } from './dock.js'

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  size: { type: String, default: 'md', validator: v => ['sm', 'md', 'lg'].includes(v) },
  /** Keeps one height whatever is inside: for a dialog with tabs. */
  tall: Boolean
})
const open = defineModel('open', { type: Boolean, default: false })
const slots = useSlots()
const dock = useDock(open)

/* A form opens on its first field, not on Close; on a touch screen that would bring the keyboard up over it. */
function start(event) {
  const field = matchMedia('(pointer: fine)').matches && event.currentTarget?.querySelector('.pk-dialog-body :is(input, textarea, .pk-select):not(:disabled)')
  if (!field) return
  event.preventDefault()
  field.focus()
}
</script>
<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="pk-scrim"/>
      <DialogContent class="pk-dialog" :class="[`pk-dialog--${size}`, { 'pk-dialog--tall': tall }]" v-bind="description ? {} : { 'aria-describedby': undefined }" @open-auto-focus="start">
        <header class="pk-dialog-head">
          <DialogTitle class="pk-dialog-title">{{ title }}</DialogTitle>
          <DialogClose class="pk-button pk-button--ghost pk-button--md pk-icon-button" aria-label="Close"><X aria-hidden="true"/></DialogClose>
        </header>
        <div class="pk-dialog-body">
          <DialogDescription v-if="description" class="pk-dialog-description">{{ description }}</DialogDescription>
          <slot/>
        </div>
        <footer v-if="slots.footer" class="pk-dialog-foot"><slot name="footer" :close="() => open = false"/></footer>
        <div :ref="el => dock = el" class="pk-dock"/>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
<style>
.pk-scrim { position: fixed; inset: 0; z-index: var(--pk-z-dialog); background: var(--pk-scrim); animation: pk-show var(--pk-dur-enter) var(--pk-ease-out); }
.pk-dialog {
  position: fixed; z-index: var(--pk-z-dialog); inset: 0; margin: auto; display: flex; flex-direction: column; width: min(560px, 100vw - 48px); height: fit-content; max-height: min(860px, 100dvh - 64px); overflow: hidden;
  border: var(--pk-border) solid var(--pk-line); border-radius: var(--pk-radius-lg); background: var(--pk-surface); color: var(--pk-ink); box-shadow: var(--pk-shadow-dialog); outline: 0;
  font: var(--pk-weight-regular) var(--pk-text-md)/1.5 var(--pk-font); animation: pk-rise var(--pk-dur-enter) var(--pk-ease-out);
}
.pk-dialog--sm { width: min(440px, 100vw - 48px); }
.pk-dialog--lg { width: min(960px, 100vw - 48px); }
.pk-dialog--tall { height: 860px; }
.pk-dock { display: contents; }
.pk-dialog:focus-visible { outline: var(--pk-focus-ring); outline-offset: -3px; }
.pk-dialog[data-state="closed"], .pk-scrim[data-state="closed"] { animation: pk-leave var(--pk-dur-exit) var(--pk-ease-in) forwards; }
.pk-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--pk-space-3); padding: var(--pk-space-4) var(--pk-space-3) var(--pk-space-3) var(--pk-space-5); }
.pk-dialog-title { margin: 0; font-size: var(--pk-text-lg); font-weight: var(--pk-weight-bold); line-height: 1.3; }
.pk-dialog-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--pk-space-1) var(--pk-space-5) var(--pk-space-5); }
/* Tabs that are the whole body stay in sight while their panel scrolls. */
.pk-dialog-body > .pk-tabs > .pk-tabs-list { position: sticky; z-index: 2; top: calc(-1 * var(--pk-space-1)); background: var(--pk-surface); }
.pk-dialog-description { margin: 0 0 var(--pk-space-4); color: var(--pk-ink-muted); text-wrap: pretty; }
.pk-dialog-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--pk-space-2); padding: var(--pk-space-3) var(--pk-space-5) var(--pk-space-4); border-top: var(--pk-border) solid var(--pk-line); }
@media (max-width: 600px) {
  .pk-dialog:not(.pk-dialog--question) { inset: auto 0 0; margin: 0; width: 100%; max-height: calc(100dvh - 32px); border-width: 1px 0 0; border-radius: var(--pk-radius-lg) var(--pk-radius-lg) 0 0; padding-bottom: env(safe-area-inset-bottom); }
  .pk-dialog-foot > .pk-button { flex: 1; }
}
@media (prefers-reduced-motion: reduce) { .pk-dialog { animation-name: pk-show; } }
</style>
