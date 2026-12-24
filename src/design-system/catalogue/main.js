import { createApp, h, ref } from 'vue'
import { PkConfirmHost, PkToaster } from '@/design-system'
import './catalogue.css'
import './look.js'
import Catalogue from './Catalogue.vue'
import SettingsDemo from './SettingsDemo.vue'

/* ?settings is the settings dialog alone: what the catalogue shows in a phone. */
const open = ref(true)
const Settings = () => [h(SettingsDemo, { open: open.value, 'onUpdate:open': value => open.value = value }), h(PkConfirmHost), h(PkToaster),
  open.value ? null : h('button', { class: 'pk-button pk-button--secondary', style: 'margin: 24px', onClick: () => open.value = true }, 'Open the settings')]
createApp(new URLSearchParams(location.search).has('settings') ? Settings : Catalogue).mount('#app')
