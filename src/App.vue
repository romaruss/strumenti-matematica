<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppNavbar from './components/AppNavbar.vue'
import AppSidebar from './components/AppSidebar.vue'
import { isGameFocused } from './composables/useGameFocus'

const route = useRoute()
const wideRoutes = new Set([
  'scheda-editor',
  'attivita-nuova',
  'attivita-modifica',
  'canva-import',
])
const isWide = computed(() => typeof route.name === 'string' && wideRoutes.has(route.name))
const isScrolled = ref(false)

function handleScroll() {
  isScrolled.value = window.scrollY > 50
}

watch(
  isGameFocused,
  (focused) => document.body.classList.toggle('game-focus', focused),
  { immediate: true },
)

onMounted(() => window.addEventListener('scroll', handleScroll))
onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  document.body.classList.remove('game-focus')
})
</script>

<template>
  <div :class="isGameFocused ? 'h-screen overflow-hidden' : 'min-h-screen'">
    <AppNavbar v-if="!isGameFocused" :is-scrolled="isScrolled" />
    <div
      class="app-main-wrap mx-auto flex flex-col lg:flex-row"
      :class="
        isGameFocused
          ? 'h-full max-w-none gap-0 p-1'
          : ['gap-6 px-4 py-6', isWide ? 'max-w-none' : 'max-w-6xl']
      "
    >
      <main class="app-main min-w-0 flex-1" :class="isGameFocused ? 'h-full overflow-hidden' : ''">
        <RouterView />
      </main>
      <AppSidebar v-if="!isGameFocused" />
    </div>
  </div>
</template>
