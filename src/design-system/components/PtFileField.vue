<script setup>
/* A file: a sound for a new level, an exported tournament. It can be chosen or dropped, played back when it is a sound, and removed. It
 * reads nothing: `select` hands over the File, and too big or the wrong kind is said here, in words. */
import { computed, ref, useId } from 'vue'
import { CircleAlert, Play, Trash2, Upload } from '@lucide/vue'
import PtButton from './PtButton.vue'
import PtIconButton from './PtIconButton.vue'

const props = defineProps({
  label: { type: String, required: true },
  fileName: { type: String, default: '' },
  empty: { type: String, default: 'No file' },
  accept: { type: String, default: '' },
  maxSize: { type: Number, default: 0 },
  action: { type: String, default: 'Choose file' },
  playable: Boolean,
  disabled: Boolean
})
const emit = defineEmits(['select', 'clear', 'play'])
const id = useId()
const input = ref(null)
const over = ref(false)
const error = ref('')
const limit = computed(() => props.maxSize >= 1e6 ? `${props.maxSize / 1e6} MB` : `${Math.round(props.maxSize / 1e3)} KB`)

function accepts(file) {
  return !props.accept || props.accept.split(',').map(kind => kind.trim()).some(kind =>
    kind.startsWith('.') ? file.name.toLowerCase().endsWith(kind) : kind.endsWith('/*') ? file.type.startsWith(kind.slice(0, -1)) : file.type === kind)
}
function take(file) {
  if (!file || props.disabled) return
  error.value = !accepts(file) ? `${file.name} is not the kind of file expected here.`
    : props.maxSize && file.size > props.maxSize ? `${file.name} is over ${limit.value}. Choose a smaller one.` : ''
  if (!error.value) emit('select', file)
}
</script>
<template>
  <div class="pt-field" role="group" :aria-labelledby="`${id}-label`" :data-disabled="disabled || undefined">
    <span :id="`${id}-label`" class="pt-field-label">{{ label }}</span>
    <div class="pt-file" :data-over="over || undefined" @dragover.prevent="over = !disabled" @dragleave="over = false" @drop.prevent="event => { over = false; take(event.dataTransfer.files[0]) }">
      <PtIconButton v-if="playable && fileName" :icon="Play" :label="`Play: ${label}`" size="sm" :disabled="disabled" @click="emit('play')"/>
      <span class="pt-file-name" :class="{ 'pt-file-name--empty': !fileName }" :title="fileName || undefined">{{ fileName || empty }}</span>
      <PtIconButton v-if="fileName" :icon="Trash2" :label="`Remove: ${label}`" size="sm" destructive :disabled="disabled" @click="emit('clear')"/>
      <PtButton size="sm" :icon="Upload" :disabled="disabled" :aria-describedby="error ? `${id}-note` : undefined" @click="input.click()">{{ action }}</PtButton>
      <input ref="input" type="file" hidden :accept="accept" @change="event => { take(event.target.files[0]); event.target.value = '' }">
    </div>
    <p v-if="error" :id="`${id}-note`" class="pt-field-note pt-field-note--error" role="alert"><CircleAlert aria-hidden="true"/><span class="pt-field-note-text">{{ error }}</span></p>
  </div>
</template>
<style>
.pt-file { display: flex; align-items: center; gap: var(--pt-space-1); min-width: 0; padding: var(--pt-space-1) var(--pt-space-1) var(--pt-space-1) var(--pt-space-2); border: 1px dashed var(--pt-line-strong); border-radius: calc(var(--pt-radius-md) + 4px); }
.pt-file[data-over] { border-style: solid; border-color: var(--pt-accent); background: var(--pt-accent-tint); }
.pt-file-name { flex: 1; min-width: 0; padding-inline: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pt-file-name--empty { color: var(--pt-ink-muted); }
</style>
