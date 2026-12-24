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
        <TooltipContent class="pt-tooltip" :side="side" :side-offset="6" :collision-padding="8">{{ text }}</TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>
<style>
.pt-tooltip {
  z-index: var(--pt-z-tooltip); max-width: 260px; padding: 6px 10px; border-radius: var(--pt-radius-sm);
  background: var(--pt-ink); color: var(--pt-canvas); box-shadow: var(--pt-shadow-float);
  font: var(--pt-weight-medium) var(--pt-text-sm)/1.4 var(--pt-font);
  transform-origin: var(--reka-tooltip-content-transform-origin); animation: pt-pop var(--pt-dur-base) var(--pt-ease-out);
}
@media (prefers-reduced-motion: reduce) { .pt-tooltip { animation-name: pt-show; } }
</style>
