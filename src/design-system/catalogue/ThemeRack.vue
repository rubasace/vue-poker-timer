<script setup>
/* The themes as chips to pick from: a radio group, so arrow keys go through them. */
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { PkChip, themes } from '@/design-system'
import { look } from './look.js'

const denomination = { hundred: '100', quarter: '25', nickel: '5', ten: '10', one: '1' }
</script>
<template>
  <RadioGroupRoot v-model="look.theme" class="cat-rack" orientation="horizontal" aria-label="Theme">
    <RadioGroupItem v-for="theme in themes" :key="theme.id" :value="theme.id" class="cat-rack-chip" :aria-label="theme.name">
      <PkChip :theme="theme.id" :text="denomination[theme.id]"/><span class="cat-rack-name">{{ theme.name }}</span>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
