<script setup>
/* A group that stands apart: a section of the settings, a panel of actions. Never one inside another; inside a card, space separates. */
defineProps({ title: { type: String, default: '' }, description: { type: String, default: '' }, as: { type: String, default: 'section' } })
</script>
<template>
  <component :is="as" class="pt-card">
    <header v-if="title || $slots.actions" class="pt-card-head">
      <div class="pt-card-titles">
        <h3 class="pt-card-title">{{ title }}</h3>
        <p v-if="description" class="pt-card-description">{{ description }}</p>
      </div>
      <slot name="actions"/>
    </header>
    <slot/>
  </component>
</template>
<style>
.pt-card { min-width: 0; padding: var(--pt-space-5); border: var(--pt-border) solid var(--pt-line); border-radius: var(--pt-radius-lg); background: var(--pt-surface); color: var(--pt-ink); font: var(--pt-weight-regular) var(--pt-text-md)/1.5 var(--pt-font); }
.pt-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--pt-space-4); margin-bottom: var(--pt-space-4); }
.pt-card-title { margin: 0; font-size: var(--pt-text-lg); font-weight: var(--pt-weight-bold); line-height: 1.3; }
.pt-card-description { margin: 2px 0 0; color: var(--pt-ink-muted); font-size: var(--pt-text-sm); }
@media (max-width: 600px) { .pt-card { padding: var(--pt-space-4); } }
</style>
