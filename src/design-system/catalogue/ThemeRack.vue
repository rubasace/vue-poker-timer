<script setup>
import { PkThemePicker } from '@/design-system'

const theme = defineModel({ type: String, required: true })
</script>
<template><PkThemePicker v-model="theme"/></template>
