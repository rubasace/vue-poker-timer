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
  <TabsRoot v-model="model" class="pt-tabs">
    <TabsList ref="list" class="pt-tabs-list" :aria-label="label">
      <TabsTrigger v-for="tab in tabs" :key="tab.value" class="pt-tabs-tab" :value="tab.value" :disabled="tab.disabled">
        <component :is="tab.icon" v-if="tab.icon" aria-hidden="true"/>{{ tab.label }}
      </TabsTrigger>
      <TabsIndicator class="pt-tabs-indicator"/>
    </TabsList>
    <TabsContent v-for="tab in tabs" :key="tab.value" class="pt-tabs-panel" :value="tab.value"><slot :name="tab.value"/></TabsContent>
  </TabsRoot>
</template>
<style>
.pt-tabs { min-width: 0; font: var(--pt-weight-regular) var(--pt-text-md)/1.5 var(--pt-font); color: var(--pt-ink); }
.pt-tabs-list { position: relative; display: flex; gap: var(--pt-space-1); overflow-x: auto; scrollbar-width: none; box-shadow: inset 0 -1px 0 var(--pt-line); }
.pt-tabs-tab {
  display: inline-flex; align-items: center; gap: var(--pt-space-2); flex: none; min-height: 48px; padding: 0 var(--pt-space-4); border: 0; border-radius: var(--pt-radius-md); background: none; color: var(--pt-ink-muted);
  font: var(--pt-weight-medium) var(--pt-text-md)/1 var(--pt-font); cursor: pointer; transition: color var(--pt-dur-fast) var(--pt-ease);
}
.pt-tabs-tab svg { width: 18px; height: 18px; }
.pt-tabs-tab[data-state="active"] { color: var(--pt-ink); }
@media (hover: hover) { .pt-tabs-tab:not(:disabled):hover { color: var(--pt-ink); } }
.pt-tabs-tab:focus-visible { outline: var(--pt-focus-ring); outline-offset: -4px; }
.pt-tabs-tab:disabled { color: var(--pt-line-strong); cursor: not-allowed; }
.pt-tabs-indicator {
  position: absolute; bottom: 0; left: 0; width: var(--reka-tabs-indicator-size); height: 3px; translate: var(--reka-tabs-indicator-position); background: var(--pt-accent); border-radius: 3px 3px 0 0;
  transition: translate var(--pt-spring-dur) var(--pt-spring), width var(--pt-spring-dur) var(--pt-spring);
}
.pt-tabs-panel { padding-top: var(--pt-space-5); outline: 0; border-radius: var(--pt-radius-sm); }
.pt-tabs-panel:focus-visible { outline: var(--pt-focus-ring); outline-offset: 4px; }
</style>
