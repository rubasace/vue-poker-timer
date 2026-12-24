<script setup>
/* Sections of one panel, one at a time. Arrow keys move between tabs and open them; Tab goes into the section. Each section is the slot
 * named after its tab's value. */
import { nextTick, ref, watch } from 'vue'
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'

defineProps({
  label: { type: String, required: true },
  /** [{ value, label, icon?, disabled? }] */
  tabs: { type: Array, required: true }
})
const model = defineModel({ type: String, required: true })
const list = ref(null)
watch(model, async () => {
  await nextTick()
  const row = list.value?.$el
  const tab = row?.querySelector('[data-state="active"]')
  if (tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 })
})
</script>
<template>
  <TabsRoot v-model="model" class="pk-tabs">
    <TabsList ref="list" class="pk-tabs-list" :aria-label="label">
      <TabsTrigger v-for="tab in tabs" :key="tab.value" class="pk-tabs-tab" :value="tab.value" :disabled="tab.disabled">
        <component :is="tab.icon" v-if="tab.icon" aria-hidden="true"/>{{ tab.label }}
      </TabsTrigger>
      <TabsIndicator class="pk-tabs-indicator"/>
    </TabsList>
    <TabsContent v-for="tab in tabs" :key="tab.value" class="pk-tabs-panel" :value="tab.value"><slot :name="tab.value"/></TabsContent>
  </TabsRoot>
</template>
<style>
.pk-tabs { min-width: 0; font: var(--pk-weight-regular) var(--pk-text-md)/1.5 var(--pk-font); color: var(--pk-ink); }
.pk-tabs-list { position: relative; display: flex; gap: var(--pk-space-1); overflow-x: auto; scrollbar-width: none; box-shadow: inset 0 -1px 0 var(--pk-line); }
.pk-tabs-tab {
  display: inline-flex; align-items: center; gap: var(--pk-space-2); flex: none; min-height: 48px; padding: 0 var(--pk-space-4); border: 0; border-radius: var(--pk-radius-md); background: none; color: var(--pk-ink-muted);
  font: var(--pk-weight-medium) var(--pk-text-md)/1 var(--pk-font); cursor: pointer; transition: color var(--pk-dur-fast) var(--pk-ease);
}
.pk-tabs-tab svg { width: 18px; height: 18px; }
.pk-tabs-tab[data-state="active"] { color: var(--pk-ink); }
@media (hover: hover) { .pk-tabs-tab:not(:disabled):hover { color: var(--pk-ink); } }
.pk-tabs-tab:focus-visible { outline: var(--pk-focus-ring); outline-offset: -4px; }
.pk-tabs-tab:disabled { color: var(--pk-line-strong); cursor: not-allowed; }
.pk-tabs-indicator {
  position: absolute; bottom: 0; left: 0; width: var(--reka-tabs-indicator-size); height: 3px; translate: var(--reka-tabs-indicator-position); background: var(--pk-accent); border-radius: 3px 3px 0 0;
  transition: translate var(--pk-spring-dur) var(--pk-spring), width var(--pk-spring-dur) var(--pk-spring);
}
.pk-tabs-panel { padding-top: var(--pk-space-5); outline: 0; border-radius: var(--pk-radius-sm); }
.pk-tabs-panel:focus-visible { outline: var(--pk-focus-ring); outline-offset: 4px; }
</style>
