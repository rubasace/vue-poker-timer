<script setup>
/* For whoever judges the concept, and not part of it: takes the demo to the moments worth looking at. Drawn apart on purpose. */
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from 'reka-ui'
import { FlaskConical } from '@lucide/vue'
import { moments } from './demo.js'
import { hasSaved, isDemo, openTournament } from './tournament.js'

defineProps({ shown: { type: String, default: null } })
const open = defineModel('open', { type: Boolean, default: false })
defineEmits(['go'])
</script>
<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger class="tools-open"><FlaskConical aria-hidden="true"/>Concept</PopoverTrigger>
    <PopoverPortal>
      <PopoverContent class="tools" align="start" :side-offset="8" :collision-padding="8" data-keys-off aria-label="Concept tools">
        <p class="tools-note"><strong>Not part of the product.</strong> {{ isDemo ? 'Takes this demo tournament to a moment. No other tournament of this browser is touched.' : 'You are looking at the tournament saved in this browser, so it cannot be moved from here.' }}</p>
        <div v-if="isDemo" class="tools-moments">
          <button v-for="moment in moments" :key="moment.id" type="button" class="tools-moment" :aria-pressed="shown === moment.id" @click="$emit('go', moment.id)">{{ moment.label }}</button>
        </div>
        <button v-if="!isDemo" type="button" class="tools-moment" @click="openTournament('demo')">Open the demo tournament</button>
        <button v-else-if="hasSaved" type="button" class="tools-moment" @click="openTournament('saved')">Open the tournament saved here</button>
        <p class="tools-note">Space starts and pauses. Left and right change the level, up and down a minute.{{ isDemo ? ` Keys 1 to ${moments.length} go to these moments.` : '' }}</p>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
<style>
.tools-open, .tools, .tools-moment { font: var(--pk-weight-regular) var(--pk-text-sm)/1.4 var(--pk-font-code); color: var(--pk-ink); }
.tools-open { display: inline-flex; align-items: center; gap: 6px; min-height: var(--pk-control-md); padding: 0 12px; border: 1px dashed var(--pk-line-strong); border-radius: 0; background: var(--pk-canvas); cursor: pointer; }
.tools-open svg { width: 16px; height: 16px; }
.tools { z-index: var(--pk-z-popover); display: grid; gap: 12px; width: min(340px, 100vw - 16px); max-height: var(--reka-popover-content-available-height); overflow-y: auto; padding: 14px; border: 1px dashed var(--pk-line-strong); background: var(--pk-canvas); box-shadow: var(--pk-shadow-float); }
.tools-note { margin: 0; color: var(--pk-ink-muted); }
.tools-note strong { color: var(--pk-ink); font-weight: var(--pk-weight-bold); }
.tools-moments { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.tools-moment { min-height: var(--pk-control-md); padding: 6px 10px; border: 1px solid var(--pk-line-strong); background: none; text-align: start; cursor: pointer; }
.tools-moment[aria-pressed="true"] { background: var(--pk-ink); color: var(--pk-canvas); }
@media (hover: hover) { :is(.tools-open, .tools-moment:not([aria-pressed="true"])):hover { background: color-mix(in srgb, var(--pk-ink) 10%, var(--pk-canvas)); } }
:is(.tools-open, .tools-moment, .tools):focus-visible { outline: var(--pk-focus-ring); outline-offset: 2px; }
</style>
