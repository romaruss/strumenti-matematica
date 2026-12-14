<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  NAV_ITEMS,
  isNavItemActive,
  type NavItem,
} from '@/config/navigation'
import { useAppMenu } from '@/composables/useAppMenu'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()
const { openMenu, menuOpen } = useAppMenu()

const tabIds = computed(() =>
  auth.isAuthenticated
    ? ['home', 'schede', 'campionati', 'classi']
    : ['home', 'schede', 'calendario'],
)

const tabs = computed(() =>
  tabIds.value
    .map((id) => NAV_ITEMS.find((item) => item.id === id))
    .filter((item): item is NavItem => Boolean(item)),
)

function active(item: NavItem) {
  return isNavItemActive(item, route)
}
</script>

<template>
  <nav
    class="app-mobile-tabbar z-30 flex shrink-0 items-stretch justify-around gap-0.5 border-t border-white/60 bg-white/90 px-1 pt-1.5 backdrop-blur-xl lg:hidden"
    style="padding-bottom: calc(0.35rem + env(safe-area-inset-bottom))"
    aria-label="Navigazione principale"
  >
    <RouterLink
      v-for="item in tabs"
      :key="item.id"
      :to="item.to"
      class="flex min-h-[3rem] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center transition"
      :class="
        active(item)
          ? 'bg-brand-600 text-white shadow-fun'
          : 'text-slate-500 hover:bg-brand-50 hover:text-brand-700'
      "
    >
      <span class="text-xl leading-none" aria-hidden="true">{{ item.icon }}</span>
      <span class="truncate text-[10px] font-bold leading-tight">{{ item.label }}</span>
    </RouterLink>

    <button
      type="button"
      class="flex min-h-[3rem] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center transition"
      :class="
        menuOpen
          ? 'bg-brand-600 text-white shadow-fun'
          : 'text-slate-500 hover:bg-brand-50 hover:text-brand-700'
      "
      aria-label="Apri il menu"
      :aria-expanded="menuOpen"
      @click="openMenu"
    >
      <span class="flex h-5 w-5 flex-col justify-center gap-1" aria-hidden="true">
        <span class="h-0.5 w-full rounded-full bg-current" />
        <span class="h-0.5 w-full rounded-full bg-current" />
        <span class="h-0.5 w-full rounded-full bg-current" />
      </span>
      <span class="text-[10px] font-bold leading-tight">Menu</span>
    </button>
  </nav>
</template>
