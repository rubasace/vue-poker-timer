<script setup>
/* The name of an icon, or a word on why something is off. Never the only place a needed fact is written: touch has no hover. */
import { TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui'

defineProps({
  text: { type: String, required: true },
  side: { type: String, default: 'top' }
})
</script>
<template>
  <TooltipProvider :delay-duration="350">
    <TooltipRoot>
      <TooltipTrigger as-child><slot/></TooltipTrigger>
      <TooltipPortal>
        <TooltipContent class="pk-tooltip" :side="side" :side-offset="6" :collision-padding="8">{{ text }}</TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>
<style>
.pk-tooltip {
  z-index: var(--pk-z-tooltip); max-width: 260px; padding: 6px 10px; border-radius: var(--pk-radius-sm);
  background: var(--pk-ink); color: var(--pk-canvas); box-shadow: var(--pk-shadow-float);
  font: var(--pk-weight-medium) var(--pk-text-sm)/1.4 var(--pk-font);
  transform-origin: var(--reka-tooltip-content-transform-origin); animation: pk-pop var(--pk-dur-base) var(--pk-ease-out);
}
@media (prefers-reduced-motion: reduce) { .pk-tooltip { animation-name: pk-show; } }
</style>
