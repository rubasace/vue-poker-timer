<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { PtBadge, PtButton, PtSegmented } from '@/design-system'
import { contrast } from '../../theme/color.js'
import DemoStage from '../DemoStage.vue'
import { look } from '../look.js'

/* Colour roles, measured as they are on this page now, overrides included. */
const roles = [
  { title: 'Surfaces', on: null, items: [['canvas', 'The room: page and stage'], ['surface', 'Cards, dialogs'], ['surface-raised', 'Menus, notices, buttons'], ['surface-sunken', 'Fields, wells']] },
  { title: 'Ink and lines', on: '--pt-surface', items: [['ink', 'What is read'], ['ink-muted', 'Labels, hints'], ['line-strong', 'A control’s edge: 3:1'], ['line', 'Dividers: no meaning alone']] },
  { title: 'Accent and answers', on: '--pt-surface', items: [['accent', 'The next step, what is chosen'], ['positive', 'Done'], ['warning', 'Take care'], ['danger', 'Cannot be undone, went wrong']] },
  { title: 'The clock says', on: '--pt-canvas', items: [['state-paused', 'Paused'], ['state-urgent', 'Last minute'], ['state-break', 'On break'], ['progress', 'Chips left in the level']] }
]
const measured = ref({})
async function measure() {
  await nextTick()
  const probe = document.body.appendChild(document.createElement('i'))
  const color = token => {
    probe.style.color = `var(${token})`
    return getComputedStyle(probe).color
  }
  measured.value = Object.fromEntries(roles.flatMap(group => group.items.map(([role]) =>
    [role, group.on && contrast(color(`--pt-${role}`), color(group.on))])))
  probe.remove()
}
onMounted(measure)
watch(look, measure, { deep: true })

/* A 55-inch television is 1.218 m wide. Someone 60 cm from this page sees a picture `width` wide as they would see it from there. */
const metres = ref(6)
const width = computed(() => Math.round(1.218 * 0.6 / metres.value * 3780))
const narrow = computed(() => width.value > document.documentElement.clientWidth - 64)
const axis = ref(100)

const spaces = [4, 8, 12, 16, 24, 32, 48, 72]
const moved = ref(false)
</script>
<template>
  <section class="cat-section">
    <h2 class="cat-h2">Foundations</h2>
    <p class="cat-lead">Three layers. Raw values are palettes. Roles say what a colour is for, and are all a theme or a person can change. Components read roles, never raw values.</p>

    <h3 class="cat-h3 cat-block">Colour roles</h3>
    <div class="cat-roles">
      <div v-for="group in roles" :key="group.title" class="cat-role-group">
        <h4 class="cat-h4">{{ group.title }}</h4>
        <ul class="cat-role-list">
          <li v-for="[role, use] in group.items" :key="role" class="cat-role">
            <span class="cat-swatch" :style="{ background: `var(--pt-${role})` }"/>
            <span class="cat-role-words"><code>{{ role }}</code><span class="cat-role-use">{{ use }}</span></span>
            <span v-if="measured[role]" class="cat-role-ratio">{{ measured[role].toFixed(1) }}</span>
          </li>
        </ul>
      </div>
    </div>
    <p class="cat-note cat-block-note">Ratios are measured on this page as it is now, against <code>surface</code>, and against <code>canvas</code> for the clock’s states.</p>

    <h3 class="cat-h3 cat-block">Type</h3>
    <div class="cat-type">
      <div class="cat-type-axis">
        <p class="cat-type-sample" :style="{ fontStretch: `${axis}%` }">12:45 / 800</p>
        <label class="cat-range">Georama’s width, {{ axis }}%<input v-model="axis" type="range" min="68" max="125"></label>
      </div>
      <dl class="cat-type-scale">
        <div v-for="[token, use] in [['text-2xl', 'A stepper’s number'], ['text-xl', 'Section, a figure in a panel'], ['text-lg', 'Card and dialog titles'], ['text-md', 'Body and controls'], ['text-sm', 'Hints and errors'], ['text-xs', 'Table heads: the floor']]" :key="token" class="cat-type-row">
          <dt><code>{{ token }}</code></dt><dd :style="{ fontSize: `var(--pt-${token})` }">{{ use }}</dd>
        </div>
      </dl>
    </div>

    <h3 class="cat-h3 cat-block">From the back of the room</h3>
    <p class="cat-note cat-block-note">This is the size a 55-inch television looks from there, if you are about 60 cm from this page. The stage’s sizes are all percentages of its width, and none goes under 2.6%: at six metres that is still the size of this paragraph, or near it.</p>
    <PtSegmented v-model="metres" class="cat-distance" label="Distance" :options="[3, 6, 9, 12].map(value => ({ value, label: `${value} m` }))"/>
    <p v-if="narrow" class="cat-note">Your screen is narrower than that: here it is drawn smaller than it would look.</p>
    <div class="cat-distance-view"><div class="cat-distance-screen" :style="{ width: `${width}px` }"><DemoStage miniature/></div></div>

    <div class="cat-pair cat-block">
      <div>
        <h3 class="cat-h3">Space</h3>
        <ul class="cat-spaces"><li v-for="(space, i) in spaces" :key="space"><code>space-{{ i + 1 }}</code><span class="cat-space" :style="{ width: `${space}px` }"/><span>{{ space }}</span></li></ul>
      </div>
      <div>
        <h3 class="cat-h3">Shape and elevation</h3>
        <div class="cat-shapes">
          <figure v-for="[name, style, use] in [['radius-sm', { borderRadius: 'var(--pt-radius-sm)' }, 'Badges, ticks'], ['radius-md', { borderRadius: 'var(--pt-radius-md)' }, 'Controls'], ['radius-lg', { borderRadius: 'var(--pt-radius-lg)' }, 'Cards, dialogs'], ['radius-round', { borderRadius: 'var(--pt-radius-round)' }, 'Chips only']]" :key="name" class="cat-shape"><span class="cat-shape-box" :style="style"/><figcaption><code>{{ name }}</code><br>{{ use }}</figcaption></figure>
          <figure v-for="[name, use] in [['shadow-control', 'Buttons'], ['shadow-float', 'Menus, notices'], ['shadow-dialog', 'Dialogs']]" :key="name" class="cat-shape"><span class="cat-shape-box cat-shape-box--raised" :style="{ boxShadow: `var(--pt-${name})` }"/><figcaption><code>{{ name }}</code><br>{{ use }}</figcaption></figure>
        </div>
      </div>
    </div>

    <h3 class="cat-h3 cat-block">Motion</h3>
    <div class="cat-motion" :data-moved="moved || undefined">
      <PtButton @click="moved = !moved">Move them</PtButton>
      <PtBadge>Nothing travels with reduced motion on</PtBadge>
      <div v-for="[name, style, use] in [['spring', { transition: 'translate var(--pt-spring-dur) var(--pt-spring)' }, 'Thumbs, indicators'], ['ease-out', { transition: 'translate var(--pt-dur-enter) var(--pt-ease-out)' }, 'What comes in'], ['dur-tick', { transition: 'translate var(--pt-dur-tick) linear' }, 'A chip being spent']]" :key="name" class="cat-motion-row">
        <span><code>{{ name }}</code> {{ use }}</span><span class="cat-motion-track"><span class="cat-motion-dot" :style="style"/></span>
      </div>
    </div>
  </section>
</template>
