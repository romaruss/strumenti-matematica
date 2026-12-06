<script setup lang="ts">
import { computed } from 'vue'
import { ROLE_LABELS } from '@shared/roles'
import { useAuthStore } from '@/stores/auth'

withDefaults(defineProps<{ isScrolled?: boolean }>(), { isScrolled: false })

const auth = useAuthStore()
const roleLabel = computed(() => ROLE_LABELS[auth.role])
</script>

<template>
  <header
    class="app-navbar sticky top-0 z-30 bg-gradient-to-r from-brand-600 via-brand-500 to-fun-pink text-white shadow-fun transition-all"
    :class="isScrolled ? 'py-2' : 'py-4'"
  >
    <div class="mx-auto flex max-w-6xl items-center gap-3 px-4">
      <RouterLink to="/" class="flex items-center gap-3">
        <span class="animate-float text-3xl">🎓</span>
        <span
          class="font-display font-bold tracking-wide transition-all"
          :class="isScrolled ? 'text-xl' : 'text-2xl sm:text-3xl'"
        >
          Strumenti Didattici
        </span>
      </RouterLink>

      <div class="ml-auto flex items-center gap-2">
        <span v-if="auth.loading" class="text-sm font-semibold text-white/70">…</span>

        <template v-else-if="auth.isAuthenticated">
          <span
            class="hidden rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide sm:inline"
          >
            {{ roleLabel }}
          </span>
          <RouterLink
            v-if="auth.canAccess('admin')"
            to="/admin/utenti"
            class="rounded-2xl bg-white/15 px-3 py-2 text-sm font-bold transition hover:bg-white/25"
          >
            👥 Admin
          </RouterLink>
          <button
            type="button"
            class="rounded-2xl bg-white/15 px-3 py-2 text-sm font-bold transition hover:bg-white/25"
            @click="auth.logout()"
          >
            Esci
          </button>
        </template>

        <RouterLink
          v-else
          to="/login"
          class="rounded-2xl bg-white px-4 py-2 text-sm font-bold text-brand-700 shadow transition hover:bg-brand-50"
        >
          Accedi
        </RouterLink>
      </div>
    </div>
  </header>
</template>
