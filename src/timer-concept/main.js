// First: it decides which tournament the stores will find.
import './tournament.js'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import TimerConcept from './TimerConcept.vue'

createApp(TimerConcept).use(createPinia()).mount('#app')
