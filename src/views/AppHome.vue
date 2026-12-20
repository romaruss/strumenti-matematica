<script setup lang="ts">
import { computed, watch } from 'vue'
import GameCard from '@/components/ui/GameCard.vue'
import GameButton from '@/components/ui/GameButton.vue'
import CatalogFilters from '@/components/catalog/CatalogFilters.vue'
import ToolCard from '@/components/tools/ToolCard.vue'
import { GAMES } from '@/config/games'
import { subjectLabel } from '@/config/subjects'
import { TOOLS } from '@/config/tools'
import { matchesCatalogFilters, useCatalogFilters } from '@/composables/useCatalogFilters'
import { useAuthStore } from '@/stores/auth'
import { useClassroomsStore } from '@/stores/classrooms'
import { useGameAccessStore } from '@/stores/gameAccess'

const { subject, grade, hasFilters, subjectName, clear } = useCatalogFilters()
const gameAccess = useGameAccessStore()
const auth = useAuthStore()
const classrooms = useClassroomsStore()

const namePickerDisabled = computed(
  () => !auth.isAuthenticated || (classrooms.loaded && classrooms.classes.length === 0),
)

watch(
  () => auth.isAuthenticated,
  (authenticated) => {
    if (authenticated) void classrooms.load(true)
  },
  { immediate: true },
)

const filteredGames = computed(() =>
  GAMES.filter(
    (game) =>
      gameAccess.canAccessGame(game.to) &&
      matchesCatalogFilters(game, subject.value, grade.value),
  ),
)

const title = computed(() => {
  if (subject.value === 'tema') return 'Giochi a tema'
  return subject.value ? `Giochi di ${subjectName.value}` : 'Scegli un gioco'
})

const subtitle = computed(() => {
  const parts: string[] = []
  if (subject.value) parts.push(subjectName.value)
  if (grade.value) parts.push(`${grade.value}ª classe`)
  return parts.length ? parts.join(' · ') : 'Impara divertendoti con tutte le materie'
})

const emptySubject = computed(() =>
  subject.value ? subjectLabel(subject.value).toLowerCase() : 'questa materia',
)

const schedeLink = computed(() => {
  const query: Record<string, string> = {}
  if (subject.value) query.subject = subject.value
  if (grade.value) query.grade = String(grade.value)
  return { path: '/schede', query }
})
</script>

<template>
  <section class="page-wrap">
    <header class="mb-3 flex items-end justify-between gap-3">
      <div class="min-w-0">
        <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-400">
          Catalogo giochi
        </p>
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl lg:text-4xl">
          {{ title }} 🎈
        </h1>
        <p class="mt-0.5 truncate text-sm text-slate-500 sm:text-base">{{ subtitle }}</p>
      </div>
      <span
        class="hidden shrink-0 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-brand-700 shadow-sm ring-1 ring-brand-100 sm:inline"
      >
        {{ filteredGames.length }} giochi
      </span>
    </header>

    <p
      v-if="$route.query.denied"
      class="mb-3 rounded-2xl bg-fun-red/10 p-3 text-center font-semibold text-fun-red"
    >
      Il tuo livello di accesso non consente questa sezione.
    </p>

    <CatalogFilters
      :subject="subject"
      :grade="grade"
      @update:subject="subject = $event"
      @update:grade="grade = $event"
      @clear="clear"
    />

    <section class="mb-4">
      <div class="mb-2 flex items-end justify-between gap-3">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-400">
            Strumenti rapidi
          </p>
          <h2 class="font-display text-lg font-bold text-brand-700 sm:text-xl">
            Per la tua classe 🧑‍🏫
          </h2>
        </div>
        <span class="hidden text-xs font-semibold text-slate-400 sm:block">
          Nomi, timer e lavagna sempre a portata di clic
        </span>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <ToolCard
          v-for="tool in TOOLS"
          :key="tool.to"
          :to="tool.to"
          :emoji="tool.emoji"
          :title="tool.title"
          :description="tool.description"
          :color="tool.color"
          :disabled="tool.requiresClass === true && namePickerDisabled"
        />
      </div>
    </section>

    <div
      v-if="filteredGames.length"
      class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5"
    >
      <GameCard
        v-for="game in filteredGames"
        :key="game.to"
        :to="game.to"
        :emoji="game.emoji"
        :title="game.title"
        :description="game.description"
        :color="game.color"
        :subject="game.subject"
        :grade="game.grade"
      />
    </div>

    <div v-else class="app-card p-6 text-center sm:p-8">
      <p class="text-xl font-bold text-slate-700">
        Nessun gioco disponibile per {{ emptySubject }}.
      </p>
      <p class="mt-1 text-slate-500">
        Puoi però creare attività e schede didattiche per questa materia.
      </p>
      <RouterLink :to="schedeLink" class="mt-4 inline-block">
        <GameButton variant="secondary">📄 Vai alle schede</GameButton>
      </RouterLink>
    </div>

    <p v-if="hasFilters" class="mt-3 text-center text-xs text-slate-400">
      Filtri attivi<span v-if="subject"> · {{ subjectName }}</span
      ><span v-if="grade"> · {{ grade }}ª classe</span>
    </p>
  </section>
</template>
