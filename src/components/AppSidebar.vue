<script setup lang="ts">
import { useRoute } from 'vue-router'
import type { Subject } from '@shared/schema'
import { MENU_SUBJECTS, SUBJECTS } from '@/config/subjects'
import { GAMES } from '@/config/games'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const auth = useAuthStore()

const links = GAMES.map((game) => ({
  to: game.to,
  emoji: game.emoji,
  label: game.title,
}))

function subjectName(value: Subject) {
  return SUBJECTS.find((subject) => subject.value === value)?.label ?? value
}

function isSubjectGamesActive(value: Subject) {
  return route.path === '/' && route.query.subject === value
}

function isSubjectSheetsActive(value: Subject) {
  return route.path === '/schede' && route.query.subject === value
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
        <ul class="space-y-1">
          <li
            v-for="subject in MENU_SUBJECTS"
            :key="subject.value"
            class="flex items-center gap-1"
          >
            <RouterLink
              :to="{ path: '/', query: { subject: subject.value } }"
              class="flex flex-1 items-center gap-2 rounded-2xl px-3 py-2 font-semibold transition"
              :class="
                isSubjectGamesActive(subject.value)
                  ? 'bg-brand-100 text-brand-700'
                  : 'text-slate-600 hover:bg-brand-100 hover:text-brand-700'
              "
            >
              <span class="text-lg">{{ subject.emoji }}</span>
              <span>{{ subject.label }}</span>
            </RouterLink>
            <RouterLink
              :to="{ path: '/schede', query: { subject: subject.value } }"
              :title="`Schede di ${subjectName(subject.value)}`"
              class="rounded-xl px-2 py-2 text-base transition"
              :class="
                isSubjectSheetsActive(subject.value)
                  ? 'bg-brand-100 text-brand-700'
                  : 'text-slate-400 hover:bg-brand-50 hover:text-brand-700'
              "
            >
              📄
            </RouterLink>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="mb-2 px-2 font-display text-lg font-bold text-brand-700">Giochi</h2>
        <ul class="space-y-1.5">
          <li v-for="link in links" :key="link.to">
            <RouterLink
              :to="link.to"
              class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
              active-class="bg-brand-100 text-brand-700"
            >
              <span class="text-xl">{{ link.emoji }}</span>
              <span>{{ link.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>

      <RouterLink
        to="/schede"
        class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
        active-class="bg-brand-100 text-brand-700"
      >
        <span class="text-xl">📄</span>
        <span>Schede e attività</span>
      </RouterLink>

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
        to="/admin/utenti"
        class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
        active-class="bg-brand-100 text-brand-700"
      >
        <span class="text-xl">👥</span>
        <span>Utenti e permessi</span>
      </RouterLink>
    </nav>
  </aside>
</template>
