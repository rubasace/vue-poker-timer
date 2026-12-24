<script setup>
/* A file: a sound for a new level, an exported tournament. It can be chosen or dropped, played back when it is a sound, and removed. It
 * reads nothing: `select` hands over the File, and too big or the wrong kind is said here, in words. */
import { computed, ref, useId } from 'vue'
import { CircleAlert, Play, Trash2, Upload } from '@lucide/vue'
import PkButton from './PkButton.vue'
import PkIconButton from './PkIconButton.vue'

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
  <div class="pk-field" role="group" :aria-labelledby="`${id}-label`" :data-disabled="disabled || undefined">
    <span :id="`${id}-label`" class="pk-field-label">{{ label }}</span>
    <div class="pk-file" :data-over="over || undefined" @dragover.prevent="over = !disabled" @dragleave="over = false" @drop.prevent="event => { over = false; take(event.dataTransfer.files[0]) }">
      <PkIconButton v-if="playable && fileName" :icon="Play" :label="`Play: ${label}`" size="sm" :disabled="disabled" @click="emit('play')"/>
      <span class="pk-file-name" :class="{ 'pk-file-name--empty': !fileName }" :title="fileName || undefined">{{ fileName || empty }}</span>
      <PkIconButton v-if="fileName" :icon="Trash2" :label="`Remove: ${label}`" size="sm" destructive :disabled="disabled" @click="emit('clear')"/>
      <PkButton size="sm" :icon="Upload" :disabled="disabled" :aria-describedby="error ? `${id}-note` : undefined" @click="input.click()">{{ action }}</PkButton>
      <input ref="input" type="file" hidden :accept="accept" @change="event => { take(event.target.files[0]); event.target.value = '' }">
    </div>
    <p v-if="error" :id="`${id}-note`" class="pk-field-note pk-field-note--error" role="alert"><CircleAlert aria-hidden="true"/><span class="pk-field-note-text">{{ error }}</span></p>
  </div>
</template>
<style>
.pk-file { display: flex; align-items: center; gap: var(--pk-space-1); min-width: 0; padding: var(--pk-space-1) var(--pk-space-1) var(--pk-space-1) var(--pk-space-2); border: 1px dashed var(--pk-line-strong); border-radius: calc(var(--pk-radius-md) + 4px); }
.pk-file[data-over] { border-style: solid; border-color: var(--pk-accent); background: var(--pk-accent-tint); }
.pk-file-name { flex: 1; min-width: 0; padding-inline: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pk-file-name--empty { color: var(--pk-ink-muted); }
</style>
