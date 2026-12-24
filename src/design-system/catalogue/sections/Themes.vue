<script setup>
import { PkButton, themes } from '@/design-system'
import DemoStage from '../DemoStage.vue'
import { look } from '../look.js'
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">Themes</h2>
    <p class="cat-lead">Each is a chip you could be handed. A theme is one CSS file that names a body, an inlay and its spots; <code>npm run test:design-system</code> holds it to WCAG AA, pair by pair.</p>
    <ul class="cat-themes">
      <li v-for="theme in themes" :key="theme.id" class="cat-theme" :data-pk-theme="theme.id">
        <DemoStage miniature :seconds="theme.id === 'nickel' ? 42 : 754" :on-break="theme.id === 'quarter'"/>
        <div class="cat-theme-words">
          <div><h3 class="cat-h3">{{ theme.name }}</h3><p class="cat-note">{{ theme.note }}</p></div>
          <PkButton :variant="look.theme === theme.id ? 'primary' : 'secondary'" size="sm" :aria-pressed="look.theme === theme.id" @click="look.theme = theme.id">{{ look.theme === theme.id ? 'Wearing it' : `Wear ${theme.name}` }}</PkButton>
        </div>
      </li>
    </ul>
  </section>
</template>
