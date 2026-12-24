<script setup>
/* A group that stands apart: a section of the settings, a panel of actions. Never one inside another; inside a card, space separates. */
defineProps({ title: { type: String, default: '' }, description: { type: String, default: '' }, as: { type: String, default: 'section' } })
</script>
<template>
  <component :is="as" class="pk-card">
    <header v-if="title || $slots.actions" class="pk-card-head">
      <div class="pk-card-titles">
        <h3 class="pk-card-title">{{ title }}</h3>
        <p v-if="description" class="pk-card-description">{{ description }}</p>
      </div>
      <slot name="actions"/>
    </header>
    <slot/>
  </component>
</template>
<style>
.pk-card { min-width: 0; padding: var(--pk-space-5); border: var(--pk-border) solid var(--pk-line); border-radius: var(--pk-radius-lg); background: var(--pk-surface); color: var(--pk-ink); font: var(--pk-weight-regular) var(--pk-text-md)/1.5 var(--pk-font); }
.pk-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--pk-space-4); margin-bottom: var(--pk-space-4); }
.pk-card-title { margin: 0; font-size: var(--pk-text-lg); font-weight: var(--pk-weight-bold); line-height: 1.3; }
.pk-card-description { margin: 2px 0 0; color: var(--pk-ink-muted); font-size: var(--pk-text-sm); }
@media (max-width: 600px) { .pk-card { padding: var(--pk-space-4); } }
</style>
