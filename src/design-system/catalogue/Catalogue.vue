<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { PtBadge, PtButton, PtConfirmHost, PtToaster } from '@/design-system'
import { changes, clearLook } from './look.js'
import ThemeRack from './ThemeRack.vue'
import Opening from './sections/Opening.vue'
import Foundations from './sections/Foundations.vue'
import Themes from './sections/Themes.vue'
import Overrides from './sections/Overrides.vue'
import ClockPieces from './sections/ClockPieces.vue'
import Controls from './sections/Controls.vue'
import Desk from './sections/Desk.vue'

const sections = [
  { id: 'opening', title: 'Together' }, { id: 'foundations', title: 'Foundations' }, { id: 'themes', title: 'Themes' }, { id: 'yours', title: 'Make it yours' },
  { id: 'clock', title: 'Clock pieces' }, { id: 'controls', title: 'Controls' }, { id: 'desk', title: 'The director’s desk' }
]
const here = ref('opening')
let observer
onMounted(() => {
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) here.value = entry.target.id
  }, { rootMargin: '-30% 0px -65%' })
  sections.forEach(({ id }) => observer.observe(document.getElementById(id)))
})
onUnmounted(() => observer.disconnect())
</script>
<template>
  <a class="cat-skip" href="#opening">Skip to the catalogue</a>
  <header class="cat-bar">
    <a class="cat-brand" href="#opening">Poker Clock <span class="cat-brand-what">design system</span></a>
    <nav class="cat-nav" aria-label="Sections">
      <a v-for="section in sections" :key="section.id" class="cat-nav-link" :href="`#${section.id}`" :aria-current="here === section.id ? 'true' : undefined">{{ section.title }}</a>
    </nav>
    <div class="cat-bar-theme">
      <template v-if="changes"><PtBadge tone="accent">{{ changes }} changed</PtBadge><PtButton size="sm" variant="ghost" @click="clearLook">Reset</PtButton></template>
      <ThemeRack/>
    </div>
  </header>
  <main class="cat-main">
    <Opening id="opening"/>
    <Foundations id="foundations"/>
    <Themes id="themes"/>
    <Overrides id="yours"/>
    <ClockPieces id="clock"/>
    <Controls id="controls"/>
    <Desk id="desk"/>
  </main>
  <footer class="cat-foot">Tokens, roles and how to add a theme: <code>DESIGN.md</code> in the repository. What came from where: <code>src/design-system/NOTICE.md</code>.</footer>
  <PtConfirmHost/>
  <PtToaster/>
</template>
