<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppNavbar from './components/AppNavbar.vue'
import AppSidebar from './components/AppSidebar.vue'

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

onMounted(() => window.addEventListener('scroll', handleScroll))
onBeforeUnmount(() => window.removeEventListener('scroll', handleScroll))
</script>

<template>
  <div class="min-h-screen">
    <AppNavbar :is-scrolled="isScrolled" />
    <div
      class="app-main-wrap mx-auto flex flex-col gap-6 px-4 py-6 lg:flex-row"
      :class="isWide ? 'max-w-none' : 'max-w-6xl'"
    >
      <main class="app-main min-w-0 flex-1">
        <RouterView />
      </main>
      <AppSidebar />
    </div>
  </div>
</template>
