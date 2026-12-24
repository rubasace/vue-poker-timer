<script setup>
/* A task that needs the screen for itself: settings, editing a level. Focus goes in, stays in and comes back to what opened it; Escape
 * and the scrim close it. The head and the foot stay while the body scrolls (the frame is adapted from Sidevoice's
 * ui/primitives/Dialog.tsx; see ../NOTICE.md). On a phone it is a sheet from the bottom. For a yes or no, use useConfirm. */
import { useSlots } from 'vue'
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { X } from '@lucide/vue'

defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  size: { type: String, default: 'md', validator: v => ['sm', 'md', 'lg'].includes(v) }
})
const open = defineModel('open', { type: Boolean, default: false })
const slots = useSlots()

/* A form opens on its first field, not on Close; on a touch screen that would bring the keyboard up over it. */
function start(event) {
  const field = matchMedia('(pointer: fine)').matches && event.currentTarget?.querySelector('.pt-dialog-body :is(input, textarea, .pt-select):not(:disabled)')
  if (!field) return
  event.preventDefault()
  field.focus()
}
</script>
<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="pt-scrim"/>
      <DialogContent class="pt-dialog" :class="`pt-dialog--${size}`" v-bind="description ? {} : { 'aria-describedby': undefined }" @open-auto-focus="start">
        <header class="pt-dialog-head">
          <DialogTitle class="pt-dialog-title">{{ title }}</DialogTitle>
          <DialogClose class="pt-button pt-button--ghost pt-button--md pt-icon-button" aria-label="Close"><X aria-hidden="true"/></DialogClose>
        </header>
        <div class="pt-dialog-body">
          <DialogDescription v-if="description" class="pt-dialog-description">{{ description }}</DialogDescription>
          <slot/>
        </div>
        <footer v-if="slots.footer" class="pt-dialog-foot"><slot name="footer" :close="() => open = false"/></footer>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
<style>
.pt-scrim { position: fixed; inset: 0; z-index: var(--pt-z-dialog); background: var(--pt-scrim); animation: pt-show var(--pt-dur-enter) var(--pt-ease-out); }
.pt-dialog {
  position: fixed; z-index: var(--pt-z-dialog); inset: 0; margin: auto; display: flex; flex-direction: column; width: min(560px, 100vw - 48px); height: fit-content; max-height: min(860px, 100dvh - 64px); overflow: hidden;
  border: var(--pt-border) solid var(--pt-line); border-radius: var(--pt-radius-lg); background: var(--pt-surface); color: var(--pt-ink); box-shadow: var(--pt-shadow-dialog); outline: 0;
  font: var(--pt-weight-regular) var(--pt-text-md)/1.5 var(--pt-font); animation: pt-rise var(--pt-dur-enter) var(--pt-ease-out);
}
.pt-dialog--sm { width: min(440px, 100vw - 48px); }
.pt-dialog--lg { width: min(960px, 100vw - 48px); }
.pt-dialog:focus-visible { outline: var(--pt-focus-ring); outline-offset: -3px; }
.pt-dialog[data-state="closed"], .pt-scrim[data-state="closed"] { animation: pt-leave var(--pt-dur-exit) var(--pt-ease-in) forwards; }
.pt-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--pt-space-3); padding: var(--pt-space-4) var(--pt-space-3) var(--pt-space-3) var(--pt-space-5); }
.pt-dialog-title { margin: 0; font-size: var(--pt-text-lg); font-weight: var(--pt-weight-bold); line-height: 1.3; }
.pt-dialog-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--pt-space-1) var(--pt-space-5) var(--pt-space-5); }
.pt-dialog-description { margin: 0 0 var(--pt-space-4); color: var(--pt-ink-muted); text-wrap: pretty; }
.pt-dialog-foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--pt-space-2); padding: var(--pt-space-3) var(--pt-space-5) var(--pt-space-4); border-top: var(--pt-border) solid var(--pt-line); }
@media (max-width: 600px) {
  .pt-dialog:not(.pt-dialog--question) { inset: auto 0 0; margin: 0; width: 100%; max-height: calc(100dvh - 32px); border-width: 1px 0 0; border-radius: var(--pt-radius-lg) var(--pt-radius-lg) 0 0; padding-bottom: env(safe-area-inset-bottom); }
  .pt-dialog-foot > .pt-button { flex: 1; }
}
@media (prefers-reduced-motion: reduce) { .pt-dialog { animation-name: pt-show; } }
</style>
