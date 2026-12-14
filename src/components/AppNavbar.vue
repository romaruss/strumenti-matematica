<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ROLE_LABELS } from '@shared/roles'
import { routeSectionLabel } from '@/config/navigation'
import { useAppMenu } from '@/composables/useAppMenu'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { openMenu } = useAppMenu()
const route = useRoute()
const roleLabel = computed(() => ROLE_LABELS[auth.role])
const sectionLabel = computed(() => routeSectionLabel(route))
const initial = computed(() => {
  const name = auth.firebaseUser?.displayName?.trim()
  if (name) return name.slice(0, 1).toUpperCase()
  return roleLabel.value.slice(0, 1).toUpperCase()
})
</script>

<template>
  <header
    class="app-navbar app-topbar z-30 flex h-14 shrink-0 items-center gap-3 border-b border-white/50 bg-white/75 px-3 backdrop-blur-xl sm:px-5"
  >
    <RouterLink to="/" class="flex min-w-0 items-center gap-2 lg:hidden">
      <span class="text-2xl" aria-hidden="true">🎓</span>
      <span class="truncate font-display text-lg font-bold tracking-wide text-brand-700">
        Strumenti Didattici
      </span>
    </RouterLink>

    <div class="hidden min-w-0 items-center gap-3 lg:flex">
      <div class="min-w-0">
        <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-400">
          Strumenti Didattici
        </p>
        <h1 class="truncate font-display text-xl font-bold text-brand-700">
          {{ sectionLabel }}
        </h1>
      </div>
    </div>

    <div class="ml-auto flex items-center gap-2">
      <span v-if="auth.loading" class="text-sm font-semibold text-slate-400">…</span>

      <template v-else-if="auth.isAuthenticated">
        <span
          class="hidden rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-700 sm:inline"
        >
          {{ roleLabel }}
        </span>
        <button
          type="button"
          class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 font-display text-base font-bold text-white shadow-fun transition hover:bg-brand-700 lg:hidden"
          :aria-label="`Apri il menu, ${roleLabel}`"
          @click="openMenu"
        >
          {{ initial }}
        </button>
        <button
          type="button"
          class="hidden min-h-[2.5rem] rounded-2xl bg-white px-3 py-2 text-sm font-bold text-slate-600 ring-1 ring-brand-100 transition hover:bg-brand-50 hover:text-brand-700 lg:inline-flex"
          @click="auth.logout()"
        >
          Esci
        </button>
      </template>

      <RouterLink
        v-else
        to="/login"
        class="inline-flex min-h-[2.5rem] items-center rounded-2xl bg-brand-600 px-4 py-2 text-sm font-bold text-white shadow-fun transition hover:bg-brand-700"
      >
        Accedi
      </RouterLink>
    </div>
  </header>
</template>
