<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MANUAL_GAME_KEY,
  type Tournament,
  type TournamentGameResult,
  type TournamentMatch,
} from '@shared/tournament'
import GameButton from '@/components/ui/GameButton.vue'
import { tournamentGameDefinition } from '@/config/tournamentGames'

const props = defineProps<{
  tournament: Tournament
  match: TournamentMatch
  busy?: boolean
}>()

const emit = defineEmits<{
  play: [matchId: string, gameIndex: number, turn?: 1 | 2]
  replay: [matchId: string]
  manualResult: [matchId: string, gameIndex: number, scoreA: number, scoreB: number]
  chooseGame: [matchId: string, gameIndex: number]
}>()

const names = computed(
  () => new Map(props.tournament.participants.map((item) => [item.id, item.name])),
)
const playerAName = computed(() => names.value.get(props.match.playerAId) ?? 'Alunno')
const playerBName = computed(() =>
  props.match.playerBId ? (names.value.get(props.match.playerBId) ?? 'Alunno') : '—',
)
const played = computed(
  () => props.match.status === 'played' || props.match.status === 'replay',
)
const duel = computed(() => props.tournament.settings.matchMode === 'duel')
const manual = computed(() => props.tournament.gameKeys.includes(MANUAL_GAME_KEY))
const manualFormIndex = ref<number | null>(null)
const manualScoreA = ref<string | number>('')
const manualScoreB = ref<string | number>('')
const manualScoresValid = computed(() => {
  const rawA = String(manualScoreA.value).trim()
  const rawB = String(manualScoreB.value).trim()
  const scoreA = Number(rawA)
  const scoreB = Number(rawB)
  return (
    rawA !== '' &&
    rawB !== '' &&
    Number.isInteger(scoreA) &&
    Number.isInteger(scoreB) &&
    scoreA >= 0 &&
    scoreB >= 0
  )
})

function isManualResult(result: TournamentGameResult) {
  return result.gameKey === MANUAL_GAME_KEY
}

function gameLabel(result: TournamentGameResult) {
  if (isManualResult(result)) return 'Risultato manuale'
  return tournamentGameDefinition(result.gameKey)?.title ?? result.gameKey
}

function gameEmoji(result: TournamentGameResult) {
  return tournamentGameDefinition(result.gameKey)?.emoji ?? '🎮'
}

function resultComplete(result: TournamentGameResult) {
  return result.scoreA !== null && result.scoreB !== null
}

function turnForResult(result: TournamentGameResult): 1 | 2 | null {
  if (duel.value) return null
  if (result.scoreA === null) return 1
  if (result.scoreB === null) return 2
  return null
}

function canPlayResult(result: TournamentGameResult) {
  if (isManualResult(result)) return false
  if (duel.value) return !resultComplete(result)
  return turnForResult(result) !== null
}

function openManualForm(result: TournamentGameResult, index: number) {
  manualFormIndex.value = index
  manualScoreA.value = result.scoreA === null ? '' : String(result.scoreA)
  manualScoreB.value = result.scoreB === null ? '' : String(result.scoreB)
}

function closeManualForm() {
  manualFormIndex.value = null
}

function saveManual(index: number) {
  if (!manualScoresValid.value) return
  emit(
    'manualResult',
    props.match.id,
    index,
    Number(manualScoreA.value),
    Number(manualScoreB.value),
  )
  manualFormIndex.value = null
}

function playLabel(result: TournamentGameResult) {
  if (duel.value) {
    const partial = result.scoreA !== null || result.scoreB !== null
    return `${partial ? 'Continua' : 'Gioca'} ${gameLabel(result)}`
  }
  const turn = turnForResult(result)
  if (turn === 1) return `Turno A · ${playerAName.value}`
  if (turn === 2) return `Turno B · ${playerBName.value}`
  return `Gioca ${gameLabel(result)}`
}

function play(result: TournamentGameResult, index: number) {
  emit('play', props.match.id, index, turnForResult(result) ?? undefined)
}

function scoreText(result: TournamentGameResult) {
  if (result.scoreA === null && result.scoreB === null) {
    return isManualResult(result) ? 'Inserisci risultato' : 'Da giocare'
  }
  return `${result.scoreA ?? '—'} - ${result.scoreB ?? '—'}`
}
</script>

<template>
  <article
    class="rounded-2xl bg-white p-4 shadow-sm ring-1 transition"
    :class="
      match.status === 'played'
        ? 'ring-fun-green/30'
        : match.status === 'replay'
          ? 'ring-fun-amber/60'
          : 'ring-brand-100'
    "
  >
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div>
        <p class="font-semibold text-slate-800">
          <span :class="match.winnerId === match.playerAId ? 'text-fun-green' : ''">
            {{ playerAName }}
          </span>
          <span class="mx-1 text-slate-400">vs</span>
          <span
            :class="
              match.playerBId && match.winnerId === match.playerBId ? 'text-fun-green' : ''
            "
          >
            {{ playerBName }}
          </span>
        </p>
        <p v-if="match.status === 'bye'" class="mt-1 text-sm font-semibold text-brand-600">
          Passa al turno successivo senza giocare
        </p>
      </div>
      <div class="flex items-center gap-2">
        <span
          v-if="match.status === 'replay'"
          class="rounded-full bg-fun-amber/20 px-3 py-1 text-xs font-bold text-fun-orange"
        >
          Pareggio: ripeti
        </span>
        <span
          v-else-if="match.status === 'played'"
          class="rounded-full bg-fun-green/10 px-3 py-1 text-xs font-bold text-fun-green"
        >
          Conclusa
        </span>
        <span
          v-else-if="match.status === 'pending'"
          class="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600"
        >
          Da giocare
        </span>
        <span
          v-else
          class="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500"
        >
          Turno libero
        </span>
      </div>
    </div>

    <div v-if="match.status !== 'bye'" class="mt-3 space-y-2">
      <div
        v-for="(result, index) in match.gameResults"
        :key="`${result.gameKey}-${index}`"
        class="rounded-xl bg-slate-50 p-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="font-semibold text-slate-700">
            {{ gameEmoji(result) }} {{ gameLabel(result) }}
          </p>
          <span class="font-display text-lg font-bold text-brand-700">
            {{ scoreText(result) }}
          </span>
        </div>

        <div v-if="!duel" class="mt-1 flex flex-wrap gap-3 text-sm text-slate-500">
          <span>
            {{ playerAName }}:
            <strong>{{ result.scoreA ?? '—' }}</strong>
          </span>
          <span>
            {{ playerBName }}:
            <strong>{{ result.scoreB ?? '—' }}</strong>
          </span>
        </div>

        <div v-if="!played" class="mt-2 space-y-2">
          <div v-if="canPlayResult(result)">
            <GameButton size="sm" :disabled="busy" @click="play(result, index)">
              ▶ {{ playLabel(result) }}
            </GameButton>
          </div>

          <div v-if="manual" class="flex flex-wrap gap-2">
            <GameButton
              size="sm"
              variant="secondary"
              :disabled="busy"
              @click="openManualForm(result, index)"
            >
              ✍️ Inserisci risultato
            </GameButton>
            <GameButton
              v-if="isManualResult(result)"
              size="sm"
              variant="secondary"
              :disabled="busy"
              @click="emit('chooseGame', match.id, index)"
            >
              🎮 Scegli gioco
            </GameButton>
          </div>

          <div
            v-if="manualFormIndex === index"
            class="rounded-xl border border-brand-100 bg-white p-3"
          >
            <p class="mb-2 text-sm font-semibold text-slate-600">Risultato manuale</p>
            <div class="grid gap-2 sm:grid-cols-2">
              <label class="text-sm font-semibold text-slate-600">
                {{ playerAName }}
                <input
                  v-model="manualScoreA"
                  type="number"
                  min="0"
                  inputmode="numeric"
                  class="fun-input mt-1"
                />
              </label>
              <label class="text-sm font-semibold text-slate-600">
                {{ playerBName }}
                <input
                  v-model="manualScoreB"
                  type="number"
                  min="0"
                  inputmode="numeric"
                  class="fun-input mt-1"
                />
              </label>
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <GameButton
                size="sm"
                :disabled="busy || !manualScoresValid"
                @click="saveManual(index)"
              >
                Salva risultato
              </GameButton>
              <GameButton size="sm" variant="secondary" @click="closeManualForm">
                Annulla
              </GameButton>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="played" class="mt-3 flex flex-wrap items-center gap-2">
      <GameButton
        size="sm"
        variant="secondary"
        :disabled="busy"
        @click="emit('replay', match.id)"
      >
        🔄 Rigioca partita
      </GameButton>
      <p class="text-sm text-slate-400">Il nuovo risultato sostituisce quello precedente.</p>
    </div>
  </article>
</template>
