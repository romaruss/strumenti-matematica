<script setup lang="ts">
import { computed } from 'vue'
import GameCard from '@/components/ui/GameCard.vue'
import GameButton from '@/components/ui/GameButton.vue'
import CatalogFilters from '@/components/catalog/CatalogFilters.vue'
import { GAMES } from '@/config/games'
import { subjectLabel } from '@/config/subjects'
import { matchesCatalogFilters, useCatalogFilters } from '@/composables/useCatalogFilters'
import { useGameAccessStore } from '@/stores/gameAccess'

const { subject, grade, hasFilters, subjectName, clear } = useCatalogFilters()
const gameAccess = useGameAccessStore()

const filteredGames = computed(() =>
  GAMES.filter(
    (game) =>
      gameAccess.canAccessGame(game.to) &&
      matchesCatalogFilters(game, subject.value, grade.value),
  ),
)

const title = computed(() => {
  if (subject.value === 'tema') return 'Giochi a tema'
  return subject.value ? `Giochi di ${subjectName.value}` : 'Scegli un gioco!'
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
    <div class="mb-6 text-center">
      <h1 class="text-4xl font-bold text-brand-700 sm:text-5xl">{{ title }} 🎈</h1>
      <p class="mt-2 text-lg text-slate-500">{{ subtitle }}</p>
    </div>

    <p
      v-if="$route.query.denied"
      class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-center font-semibold text-fun-red"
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

    <div v-if="filteredGames.length" class="grid gap-5 sm:grid-cols-2">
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

    <div
      v-else
      class="rounded-4xl bg-white p-8 text-center shadow-fun ring-1 ring-brand-100"
    >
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

    <div
      class="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-brand-50 p-5"
    >
      <div>
        <h2 class="font-display text-xl font-bold text-brand-700">Cerchi schede didattiche?</h2>
        <p class="text-slate-500">
          Filtra attività e schede per materia e classe.
        </p>
      </div>
      <RouterLink :to="schedeLink">
        <GameButton variant="secondary">📄 Vai alle schede</GameButton>
      </RouterLink>
    </div>

    <p v-if="hasFilters" class="mt-4 text-center text-sm text-slate-400">
      Filtri attivi<span v-if="subject"> · {{ subjectName }}</span
      ><span v-if="grade"> · {{ grade }}ª classe</span>
    </p>
  </section>
</template>
