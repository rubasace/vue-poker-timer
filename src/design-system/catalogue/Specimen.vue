<script setup>
/* One component of the catalogue: its name, when it is the one to use, itself, and how it is written. */
defineProps({ name: { type: String, required: true }, code: { type: String, default: '' }, flush: Boolean })
</script>
<template>
  <article :id="name" class="cat-specimen">
    <div class="cat-specimen-words">
      <h3 class="cat-h3">{{ name }}</h3>
      <p class="cat-note"><slot name="when"/></p>
    </div>
    <div class="cat-specimen-main">
      <div class="cat-demo" :class="{ 'cat-demo--flush': flush }"><slot/></div>
      <pre v-if="code" class="cat-code" tabindex="0" :aria-label="`How ${name} is written`"><code>{{ code }}</code></pre>
    </div>
  </article>
</template>
