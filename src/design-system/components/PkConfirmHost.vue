<script setup>
/* Draws the questions useConfirm asks. Mounted once. Focus starts on Cancel, so an Enter too many does no harm, and a press outside does
 * not answer: wiping a tournament takes a decision. */
import { ref, watch } from 'vue'
import { AlertDialogContent, AlertDialogDescription, AlertDialogOverlay, AlertDialogPortal, AlertDialogRoot, AlertDialogTitle } from 'reka-ui'
import PkButton from './PkButton.vue'
import { question } from './confirm.js'
import { useDock } from './dock.js'

const open = ref(false)
const dock = useDock(open)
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
      <AlertDialogOverlay class="pk-scrim"/>
      <AlertDialogContent class="pk-dialog pk-dialog--sm pk-dialog--question" @open-auto-focus="event => { event.preventDefault(); event.currentTarget?.querySelector('.pk-button')?.focus() }">
        <div class="pk-confirm">
          <AlertDialogTitle class="pk-dialog-title">{{ shown?.title }}</AlertDialogTitle>
          <AlertDialogDescription class="pk-confirm-words">{{ shown?.description }}</AlertDialogDescription>
        </div>
        <footer class="pk-dialog-foot">
          <PkButton @click="answer(false)">{{ shown?.cancel }}</PkButton>
          <PkButton :variant="shown?.destructive ? 'danger' : 'primary'" @click="answer(true)">{{ shown?.action }}</PkButton>
        </footer>
        <div :ref="el => dock = el" class="pk-dock"/>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
<style>
.pk-confirm { padding: var(--pk-space-5) var(--pk-space-5) var(--pk-space-4); }
.pk-confirm-words { margin: var(--pk-space-2) 0 0; color: var(--pk-ink-muted); text-wrap: pretty; }
</style>
