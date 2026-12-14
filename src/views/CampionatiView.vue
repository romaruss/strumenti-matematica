<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { TournamentSummary } from '@shared/tournament'
import { tournamentsApi } from '@/api/tournaments'
import GameButton from '@/components/ui/GameButton.vue'

const tournaments = ref<TournamentSummary[]>([])
const loading = ref(true)
const error = ref('')

const formatLabels: Record<string, string> = {
  round_robin: 'Tutti contro tutti',
  knockout: 'Eliminazione diretta',
  groups_knockout: 'Gironi + eliminazione',
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    tournaments.value = await tournamentsApi.list()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile caricare i campionati.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <div class="page-toolbar">
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          I miei campionati 🏆
        </h1>
        <p class="hidden truncate text-sm text-slate-500 sm:block">
          Calendario, gironi, tabellone e classifica live.
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <RouterLink to="/classi">
          <GameButton variant="secondary" size="sm">👩‍🏫 Classi</GameButton>
        </RouterLink>
        <RouterLink to="/campionati/nuovo">
          <GameButton size="sm">+ Nuovo</GameButton>
        </RouterLink>
      </div>
    </div>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 font-semibold text-fun-red">
      {{ error }}
    </p>

    <p v-if="loading" class="text-slate-500">Caricamento campionati…</p>

    <div
      v-else-if="!tournaments.length"
      class="rounded-3xl bg-white p-8 text-center shadow-fun ring-1 ring-brand-100"
    >
      <p class="text-5xl">🥇</p>
      <p class="mt-3 font-display text-2xl font-bold text-slate-700">Nessun campionato ancora</p>
      <p class="mt-1 text-slate-500">
        Crea prima una classe, poi avvia il tuo primo torneo tra gli alunni.
      </p>
      <div class="mt-5 flex flex-wrap justify-center gap-2">
        <RouterLink to="/classi">
          <GameButton variant="secondary">Crea una classe</GameButton>
        </RouterLink>
        <RouterLink to="/campionati/nuovo">
          <GameButton>Avvia un campionato</GameButton>
        </RouterLink>
      </div>
    </div>

    <div v-else class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <RouterLink
        v-for="tournament in tournaments"
        :key="tournament.id"
        :to="{ name: 'campionato-dettaglio', params: { id: tournament.id } }"
        class="group rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:ring-brand-300 sm:p-5"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-sm font-semibold uppercase tracking-wide text-brand-500">
              {{ tournament.className }}
            </p>
            <h2 class="font-display text-2xl font-bold text-brand-700">{{ tournament.name }}</h2>
          </div>
          <span
            class="rounded-full px-3 py-1 text-sm font-semibold"
            :class="
              tournament.status === 'completed'
                ? 'bg-fun-amber/20 text-fun-orange'
                : 'bg-fun-green/10 text-fun-green'
            "
          >
            {{ tournament.status === 'completed' ? 'Concluso' : 'In corso' }}
          </span>
        </div>

        <p class="mt-3 text-slate-500">
          {{ formatLabels[tournament.settings.format] ?? tournament.settings.format }}
          · {{ tournament.participantsCount }} alunni
        </p>
        <div class="mt-3">
          <div class="mb-1 flex justify-between text-sm font-semibold text-slate-500">
            <span>Partite</span>
            <span>{{ tournament.matchesPlayed }} / {{ tournament.matchesTotal }}</span>
          </div>
          <div class="h-2.5 overflow-hidden rounded-full bg-brand-100">
            <div
              class="h-full rounded-full bg-gradient-to-r from-brand-500 to-fun-green"
              :style="{
                width: `${
                  tournament.matchesTotal
                    ? Math.round((tournament.matchesPlayed / tournament.matchesTotal) * 100)
                    : 0
                }%`,
              }"
            />
          </div>
        </div>
        <p class="mt-3 text-sm font-semibold text-brand-600 group-hover:underline">
          Apri campionato
        </p>
      </RouterLink>
    </div>
  </section>
</template>
