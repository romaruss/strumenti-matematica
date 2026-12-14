<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Tournament, TournamentMatch } from '@shared/tournament'
import { tournamentsApi } from '@/api/tournaments'
import { isGameFocused } from '@/composables/useGameFocus'
import { tournamentGameDefinition } from '@/config/tournamentGames'
import GameButton from '@/components/ui/GameButton.vue'

const route = useRoute()
const router = useRouter()
const tournament = ref<Tournament | null>(null)

const tournamentId = computed(() =>
  typeof route.query.campionato === 'string' ? route.query.campionato : '',
)
const matchId = computed(() =>
  typeof route.query.partita === 'string' ? route.query.partita : '',
)
const gameIndex = computed(() => {
  const value = Number(route.query.gioco)
  return Number.isInteger(value) && value >= 0 ? value : 0
})
const turn = computed(() => (Number(route.query.turno) === 2 ? 2 : 1))
const active = computed(() => Boolean(tournamentId.value && matchId.value))

const match = computed<TournamentMatch | null>(
  () => tournament.value?.matches.find((item) => item.id === matchId.value) ?? null,
)
const names = computed(
  () => new Map(tournament.value?.participants.map((item) => [item.id, item.name]) ?? []),
)
const playerAName = computed(() =>
  match.value ? (names.value.get(match.value.playerAId) ?? 'Alunno') : 'Alunno',
)
const playerBName = computed(() =>
  match.value?.playerBId ? (names.value.get(match.value.playerBId) ?? 'Alunno') : 'Alunno',
)
const game = computed(() => {
  const result = match.value?.gameResults[gameIndex.value]
  return result ? tournamentGameDefinition(result.gameKey) : null
})
const turnLabel = computed(() => {
  if (tournament.value?.settings.matchMode === 'duel') return 'Sfida a 2 giocatori'
  return `Turno ${turn.value === 2 ? 'B' : 'A'} · ${
    turn.value === 2 ? playerBName.value : playerAName.value
  }`
})

async function load() {
  if (!active.value) {
    tournament.value = null
    return
  }
  try {
    tournament.value = await tournamentsApi.get(tournamentId.value)
  } catch {
    tournament.value = null
  }
}

function backToTournament() {
  void router.push({
    name: 'campionato-dettaglio',
    params: { id: tournamentId.value },
  })
}

watch(() => [tournamentId.value, matchId.value], load)
load()
</script>

<template>
  <div
    v-if="active"
    class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-700 px-3 py-1.5 text-white shadow-fun"
    :class="isGameFocused ? 'mb-1 text-xs' : 'mb-3 text-sm'"
  >
    <p class="min-w-0 truncate font-semibold">
      🏆 {{ tournament?.name ?? 'Campionato' }}
      <span v-if="match" class="text-brand-100">
        · {{ playerAName }} vs {{ playerBName }}
        · {{ game?.emoji }} {{ game?.title ?? 'Gioco' }}
        · {{ turnLabel }}
      </span>
    </p>
    <GameButton size="sm" variant="secondary" @click="backToTournament">
      Torna al campionato
    </GameButton>
  </div>
</template>
