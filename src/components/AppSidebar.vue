<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ADMIN_NAV_ITEMS,
  NAV_ITEMS,
  isNavItemActive,
  type NavItem,
} from '@/config/navigation'
import { useAuthStore } from '@/stores/auth'
import { useClassroomsStore } from '@/stores/classrooms'

const route = useRoute()
const auth = useAuthStore()
const classrooms = useClassroomsStore()

watch(
  () => auth.isAuthenticated,
  (authenticated) => {
    if (authenticated) void classrooms.load(true)
    else classrooms.reset()
  },
  { immediate: true },
)

const visibleItems = computed(() =>
  NAV_ITEMS.filter((item) => !item.minRole || auth.canAccess(item.minRole)),
)
const visibleAdminItems = computed(() =>
  ADMIN_NAV_ITEMS.filter((item) => !item.minRole || auth.canAccess(item.minRole)),
)
const initial = computed(() => {
  const name = auth.firebaseUser?.displayName?.trim()
  return (name?.slice(0, 1) || 'U').toUpperCase()
})

function active(item: NavItem) {
  return isNavItemActive(item, route)
}

function unavailable(item: NavItem) {
  return item.requiresClass === true && classrooms.loaded && classrooms.classes.length === 0
}

function destination(item: NavItem) {
  return unavailable(item) ? '/classi' : item.to
}

function accessibleLabel(item: NavItem) {
  return unavailable(item) ? `${item.label}: crea una classe` : item.label
}

function itemTitle(item: NavItem) {
  return unavailable(item) ? 'Crea una classe per usare Estrazione nomi' : item.label
}
</script>

<template>
  <aside
    class="app-sidebar hidden h-full w-[5.75rem] shrink-0 flex-col border-r border-white/60 bg-white/70 px-1.5 py-2 backdrop-blur-xl lg:flex"
  >
    <RouterLink
      to="/"
      class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-fun-pink text-2xl text-white shadow-fun transition hover:scale-105"
      aria-label="Strumenti Didattici — Home"
    >
      🎓
    </RouterLink>

    <nav class="no-scrollbar mt-3 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
      <RouterLink
        v-for="item in visibleItems"
        :key="item.id"
        :to="destination(item)"
        class="group flex min-h-[3.5rem] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-center transition"
        :class="
          unavailable(item)
            ? 'bg-slate-50 text-slate-300 hover:bg-slate-100'
            : active(item)
              ? 'bg-brand-600 text-white shadow-fun'
              : 'text-slate-500 hover:bg-brand-50 hover:text-brand-700'
        "
        :title="itemTitle(item)"
        :aria-label="accessibleLabel(item)"
      >
        <span class="text-xl leading-none" aria-hidden="true">{{ item.icon }}</span>
        <span class="text-[10px] font-bold leading-tight">{{ item.label }}</span>
      </RouterLink>

      <template v-if="visibleAdminItems.length">
        <div class="mx-2 my-1 border-t border-brand-100" />
        <p class="px-1 text-center text-[9px] font-bold uppercase tracking-widest text-slate-400">
          Admin
        </p>
        <RouterLink
          v-for="item in visibleAdminItems"
          :key="item.id"
          :to="item.to"
          class="group flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-center transition"
          :class="
            active(item)
              ? 'bg-brand-600 text-white shadow-fun'
              : 'text-slate-500 hover:bg-brand-50 hover:text-brand-700'
          "
          :title="item.label"
        >
          <span class="text-lg leading-none" aria-hidden="true">{{ item.icon }}</span>
          <span class="text-[10px] font-bold leading-tight">{{ item.label }}</span>
        </RouterLink>
      </template>
    </nav>

    <div class="mt-2 flex flex-col items-center gap-1 border-t border-brand-100 pt-2">
      <a
        href="https://github.com/romaruss/limee"
        target="_blank"
        rel="noopener noreferrer"
        class="flex min-h-[2.5rem] w-full flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold text-amber-700 transition hover:bg-amber-50"
        title="Metti una stella su GitHub"
        aria-label="Metti una stella su GitHub"
      >
        <span class="text-base" aria-hidden="true">⭐</span>
        Stella
      </a>
      <template v-if="auth.isAuthenticated">
        <div
          class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 font-display text-sm font-bold text-brand-700"
          :title="auth.firebaseUser?.displayName ?? 'Account'"
        >
          {{ initial }}
        </div>
        <button
          type="button"
          class="flex min-h-[2.5rem] w-full flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold text-slate-500 transition hover:bg-fun-red/10 hover:text-fun-red"
          @click="auth.logout()"
        >
          <span class="text-base" aria-hidden="true">↩</span>
          Esci
        </button>
      </template>
      <RouterLink
        v-else
        to="/login"
        class="flex min-h-[2.5rem] w-full flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold text-brand-600 transition hover:bg-brand-50"
      >
        <span class="text-base" aria-hidden="true">🔐</span>
        Accedi
      </RouterLink>
    </div>
  </aside>
</template>
