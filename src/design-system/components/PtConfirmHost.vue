<script setup>
/* Draws the questions useConfirm asks. Mounted once. Focus starts on Cancel, so an Enter too many does no harm, and a press outside does
 * not answer: wiping a tournament takes a decision. */
import { ref, watch } from 'vue'
import { AlertDialogContent, AlertDialogDescription, AlertDialogOverlay, AlertDialogPortal, AlertDialogRoot, AlertDialogTitle } from 'reka-ui'
import PtButton from './PtButton.vue'
import { question } from './confirm.js'

const open = ref(false)
const shown = ref(null)   // kept while it leaves
watch(question, asked => {
  open.value = Boolean(asked)
  if (asked) shown.value = asked
}, { immediate: true })

function answer(yes) {
  question.value?.answer(yes)
  question.value = null
}
</script>
<template>
  <AlertDialogRoot :open="open" @update:open="value => value || answer(false)">
    <AlertDialogPortal>
      <AlertDialogOverlay class="pt-scrim"/>
      <AlertDialogContent class="pt-dialog pt-dialog--sm pt-dialog--question" @open-auto-focus="event => { event.preventDefault(); event.currentTarget?.querySelector('.pt-button')?.focus() }">
        <div class="pt-confirm">
          <AlertDialogTitle class="pt-dialog-title">{{ shown?.title }}</AlertDialogTitle>
          <AlertDialogDescription class="pt-confirm-words">{{ shown?.description }}</AlertDialogDescription>
        </div>
        <footer class="pt-dialog-foot">
          <PtButton @click="answer(false)">{{ shown?.cancel }}</PtButton>
          <PtButton :variant="shown?.destructive ? 'danger' : 'primary'" @click="answer(true)">{{ shown?.action }}</PtButton>
        </footer>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
<style>
.pt-confirm { padding: var(--pt-space-5) var(--pt-space-5) var(--pt-space-4); }
.pt-confirm-words { margin: var(--pt-space-2) 0 0; color: var(--pt-ink-muted); text-wrap: pretty; }
</style>
