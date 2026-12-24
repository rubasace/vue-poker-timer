<script setup>
/* The themes as chips to pick from: a radio group, so arrow keys go through them. */
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { PkChip, themes } from '@/design-system'

const theme = defineModel({ type: String, required: true })
const denomination = { hundred: '100', quarter: '25', nickel: '5', ten: '10', one: '1' }
</script>
<template>
  <RadioGroupRoot v-model="theme" class="cat-rack" orientation="horizontal" aria-label="Theme">
    <RadioGroupItem v-for="{ id, name } in themes" :key="id" :value="id" class="cat-rack-chip" :aria-label="name">
      <PkChip :theme="id" :text="denomination[id]"/><span class="cat-rack-name">{{ name }}</span>
    </RadioGroupItem>
  </RadioGroupRoot>
</template>
