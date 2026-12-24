<script setup>
/* The themes as chips to pick from: a radio group, so arrow keys go through them. v-model is the theme's id. */
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import PkChip from './PkChip.vue'
import { themes } from '../theme/themes.js'

const denomination = { hundred: '100', quarter: '25', nickel: '5', ten: '10', one: '1' }
const model = defineModel({ type: String, required: true })
</script>
<template>
  <RadioGroupRoot v-model="model" class="pk-theme-picker" orientation="horizontal" aria-label="Theme">
    <RadioGroupItem v-for="theme in themes" :key="theme.id" :value="theme.id" class="pk-theme-pick" :aria-label="theme.name">
      <PkChip :theme="theme.id" :text="denomination[theme.id]"/>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
<style>
.pk-theme-picker { display: flex; gap: 4px; }
.pk-theme-pick { position: relative; display: grid; padding: 4px; border: 0; border-radius: 50%; background: none; cursor: pointer; transition: translate var(--pk-spring-dur) var(--pk-spring); }
.pk-theme-pick .pk-chip { font-size: 40px; }
@media (hover: hover) { .pk-theme-pick:hover { translate: 0 -2px; } }
.pk-theme-pick[data-state="checked"] { box-shadow: inset 0 0 0 2px var(--pk-ink); }
.pk-theme-pick:focus-visible { outline: var(--pk-focus-ring); outline-offset: 2px; }
@media (max-width: 640px) { .pk-theme-pick { padding: 3px; } .pk-theme-pick .pk-chip { font-size: 36px; } }
</style>
