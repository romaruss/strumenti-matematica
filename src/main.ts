import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { preloadSound } from './composables/useSound'
import { useAuthStore } from './stores/auth'

preloadSound()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
useAuthStore(pinia).init()
app.use(router)

app.mount('#app')
