import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tournamentsApi } from '@/api/tournaments'

export function useTournamentResultReporter() {
  const route = useRoute()
  const router = useRouter()
  const reporting = ref(false)
  const reported = ref(false)

  const tournamentId = computed(() =>
    typeof route.query.campionato === 'string' ? route.query.campionato : '',
  )
  const matchId = computed(() =>
    typeof route.query.partita === 'string' ? route.query.partita : '',
  )
  const gameIndex = computed(() => {
    const value = Number(route.query.gioco)
    return Number.isInteger(value) && value >= 0 ? value : -1
  })
  const turn = computed(() => (Number(route.query.turno) === 2 ? 2 : 1))
  const active = computed(
    () => Boolean(tournamentId.value && matchId.value && gameIndex.value >= 0),
  )

  watch(
    () => route.fullPath,
    () => {
      reported.value = false
    },
  )

  async function save(payload: {
    turn?: 1 | 2
    score?: number
    scoreA?: number
    scoreB?: number
  }) {
    if (!active.value || reporting.value || reported.value) return
    reporting.value = true
    try {
      await tournamentsApi.reportResult(tournamentId.value, matchId.value, {
        gameIndex: gameIndex.value,
        gameKey: route.path,
        ...payload,
      })
      reported.value = true
      await router.push({
        name: 'campionato-dettaglio',
        params: { id: tournamentId.value },
      })
    } catch (error) {
      window.alert(
        error instanceof Error
          ? `Risultato non salvato: ${error.message}`
          : 'Risultato non salvato.',
      )
    } finally {
      reporting.value = false
    }
  }

  function reportTurn(score: number) {
    void save({ turn: turn.value, score })
  }

  function reportDuel(scoreA: number, scoreB: number) {
    void save({ scoreA, scoreB })
  }

  return {
    active,
    reporting,
    reported,
    tournamentId,
    matchId,
    gameIndex,
    turn,
    reportTurn,
    reportDuel,
  }
}
