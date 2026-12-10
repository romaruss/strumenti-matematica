<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { Subject } from '@shared/schema'
import { MENU_SUBJECTS } from '@/config/subjects'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()

const isAllGamesActive = computed(
  () => route.path === '/' && !route.query.subject && !route.query.grade,
)

function isSubjectGamesActive(value: Subject) {
  return route.path === '/' && route.query.subject === value
}
</script>

<template>
  <aside class="app-sidebar w-full shrink-0 lg:w-64">
    <nav
      class="sticky top-24 space-y-4 rounded-3xl bg-white/80 p-4 shadow-fun ring-1 ring-brand-100 backdrop-blur"
    >
      <RouterLink
        to="/"
        class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
        exact-active-class="bg-brand-100 text-brand-700"
      >
        <span class="text-xl">🏠</span>
        <span>Home</span>
      </RouterLink>

      <div>
        <h2 class="mb-2 px-2 font-display text-lg font-bold text-brand-700">Materie</h2>
        <RouterLink
          to="/"
          class="mb-1 flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold transition"
          :class="
            isAllGamesActive
              ? 'bg-brand-100 text-brand-700'
              : 'text-slate-600 hover:bg-brand-100 hover:text-brand-700'
          "
        >
          <span class="text-xl">🎲</span>
          <span>Mostra tutto</span>
        </RouterLink>
        <ul class="space-y-1">
          <li v-for="subject in MENU_SUBJECTS" :key="subject.value">
            <RouterLink
              :to="{ path: '/', query: { subject: subject.value } }"
              class="flex items-center gap-3 rounded-2xl px-3 py-2 font-semibold transition"
              :class="
                isSubjectGamesActive(subject.value)
                  ? 'bg-brand-100 text-brand-700'
                  : 'text-slate-600 hover:bg-brand-100 hover:text-brand-700'
              "
            >
              <span class="text-lg">{{ subject.emoji }}</span>
              <span>{{ subject.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="mb-2 px-2 font-display text-lg font-bold text-brand-700">Risorse</h2>
        <RouterLink
          to="/schede"
          class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
          active-class="bg-brand-100 text-brand-700"
        >
          <span class="text-xl">📄</span>
          <span>Schede didattiche</span>
        </RouterLink>
        <RouterLink
          to="/calendario-avvento"
          class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
          active-class="bg-brand-100 text-brand-700"
        >
          <span class="text-xl">🎄</span>
          <span>Calendario dell'Avvento</span>
        </RouterLink>
      </div>

      <div v-if="auth.canAccess('premium') || auth.canAccess('admin')">
        <h2 class="mb-2 px-2 font-display text-lg font-bold text-brand-700">Gestione</h2>
        <RouterLink
          v-if="auth.canAccess('premium')"
          to="/schede/canva"
          class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
          active-class="bg-brand-100 text-brand-700"
        >
          <span class="text-xl">🎨</span>
          <span>Importa da Canva</span>
        </RouterLink>
        <RouterLink
          v-if="auth.canAccess('admin')"
          to="/admin/giochi"
          class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
          active-class="bg-brand-100 text-brand-700"
        >
          <span class="text-xl">🎮</span>
          <span>Visibilità giochi</span>
        </RouterLink>
        <RouterLink
          v-if="auth.canAccess('admin')"
          to="/admin/utenti"
          class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
          active-class="bg-brand-100 text-brand-700"
        >
          <span class="text-xl">👥</span>
          <span>Utenti e permessi</span>
        </RouterLink>
      </div>
    </nav>
  </aside>
</template>
