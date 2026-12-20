<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppMobileMenu from './components/AppMobileMenu.vue'
import AppMobileTabBar from './components/AppMobileTabBar.vue'
import AppNavbar from './components/AppNavbar.vue'
import AppSidebar from './components/AppSidebar.vue'
import { useAppMenu } from './composables/useAppMenu'
import { isGameFocused } from './composables/useGameFocus'
import { clearTournamentOverrides } from './composables/usePersistentState'

const route = useRoute()
const { closeMenu } = useAppMenu()
const wideRoutes = new Set([
  'scheda-editor',
  'attivita-nuova',
  'attivita-modifica',
  'canva-import',
])
const immersiveRoutes = new Set(['lavagna'])
const isWide = computed(() => typeof route.name === 'string' && wideRoutes.has(route.name))
const hideShell = computed(
  () =>
    isGameFocused.value ||
    (typeof route.name === 'string' && immersiveRoutes.has(route.name)),
)
const mobileQuery = window.matchMedia('(max-width: 1023px)')
const topbarHidden = ref(false)
let lastScrollTop = 0
let scrollDelta = 0

function resetTopbarScrollState() {
  topbarHidden.value = false
  lastScrollTop = 0
  scrollDelta = 0
}

function onPageScroll(event: Event) {
  const target = event.target
  if (!(target instanceof HTMLElement) || !target.classList.contains('page-wrap')) return
  if (!mobileQuery.matches) {
    resetTopbarScrollState()
    return
  }

  const current = target.scrollTop
  if (current <= 16) {
    resetTopbarScrollState()
    return
  }

  scrollDelta += current - lastScrollTop
  lastScrollTop = current

  if (scrollDelta > 40) {
    topbarHidden.value = true
    scrollDelta = 0
  } else if (scrollDelta < -24) {
    topbarHidden.value = false
    scrollDelta = 0
  }
}

watch(
  isGameFocused,
  (focused) => document.body.classList.toggle('game-focus', focused),
  { immediate: true },
)

watch(
  () => route.fullPath,
  async () => {
    closeMenu()
    resetTopbarScrollState()
    if (!route.query.campionato) clearTournamentOverrides()
    await nextTick()
    document.querySelectorAll<HTMLElement>('.page-wrap').forEach((element) => {
      element.scrollTop = 0
    })
  },
  { immediate: true },
)

let viewportFrame = 0

function syncViewportHeight() {
  cancelAnimationFrame(viewportFrame)
  viewportFrame = requestAnimationFrame(() => {
    const height = window.visualViewport?.height ?? window.innerHeight
    document.documentElement.style.setProperty('--app-height', `${Math.round(height)}px`)
  })
}

onMounted(() => {
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('scroll', onPageScroll, { capture: true, passive: true })
  mobileQuery.addEventListener('change', resetTopbarScrollState)
  syncViewportHeight()
  window.addEventListener('resize', syncViewportHeight)
  window.visualViewport?.addEventListener('resize', syncViewportHeight)
  window.visualViewport?.addEventListener('scroll', syncViewportHeight)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeyDown)
  document.removeEventListener('scroll', onPageScroll, true)
  mobileQuery.removeEventListener('change', resetTopbarScrollState)
  window.removeEventListener('resize', syncViewportHeight)
  window.visualViewport?.removeEventListener('resize', syncViewportHeight)
  window.visualViewport?.removeEventListener('scroll', syncViewportHeight)
  cancelAnimationFrame(viewportFrame)
  document.documentElement.style.removeProperty('--app-height')
  document.body.classList.remove('game-focus')
})

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu()
}
</script>

<template>
  <div class="app-shell">
    <AppSidebar v-if="!hideShell" />

    <div class="app-frame">
      <div
        v-if="!hideShell"
        class="app-topbar-slot"
        :class="{ 'app-topbar-slot--hidden': topbarHidden }"
        :inert="topbarHidden || undefined"
      >
        <AppNavbar />
      </div>

      <main
        class="app-content"
        :class="{
          'app-content--focus': hideShell,
          'app-content--wide': isWide,
        }"
      >
        <RouterView />
      </main>

      <AppMobileTabBar v-if="!hideShell" />
    </div>

    <AppMobileMenu v-if="!hideShell" />
  </div>
</template>
