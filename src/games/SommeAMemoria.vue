<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import GameScoreSummary from '@/components/game/GameScoreSummary.vue'
import ResultsTable from '@/components/game/ResultsTable.vue'
import ChallengeToggle from '@/components/game/ChallengeToggle.vue'
import TouchKeyboard from '@/components/game/TouchKeyboard.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { useGameFocus } from '@/composables/useGameFocus'
import { useQuizDuel } from '@/composables/useQuizDuel'
import { usePersistentState } from '@/composables/usePersistentState'
import type { Operation } from '@/utils/generateOperation'

interface Config {
  amici: boolean
  entroDieci: boolean
  uguali: boolean
  finoVenti: boolean
  enableSound: boolean
  gameTimer: number
  challenge: boolean
}

const MAX_OPERATIONS = 10

const config = usePersistentState<Config>('somme-config', {
  amici: true,
  entroDieci: true,
  uguali: true,
  finoVenti: true,
  enableSound: false,
  gameTimer: 10,
  challenge: false,
})

if (typeof config.value.challenge !== 'boolean') {
  config.value.challenge = false
}

type Pair = [number, number]

const AMICI_DEL_DIECI: Pair[] = [
  [1, 9], [2, 8], [3, 7], [4, 6], [5, 5], [9, 1], [8, 2], [7, 3], [6, 4],
]
const ENTRO_DIECI: Pair[] = [
  [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 2], [3, 4], [3, 5], [3, 6],
  [4, 2], [4, 3], [4, 5], [5, 2], [5, 3], [5, 4], [6, 2], [6, 3], [7, 2],
]
const NUMERI_UGUALI: Pair[] = [
  [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7], [8, 8], [9, 9], [10, 10],
]
const FINO_VENTI: Pair[] = [
  [2, 9], [3, 8], [4, 7], [5, 6], [2, 10], [3, 9], [4, 8], [5, 7], [6, 5],
  [7, 4], [8, 3], [9, 2], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6], [10, 7],
  [10, 8], [10, 9],
]

const showConfig = ref(false)
const showResults = ref(false)
const answers = reactive<Record<number, string>>({ 0: '', 1: '' })
const duel = computed(() => config.value.challenge === true)
const { setFocused } = useGameFocus()

const {
  questions,
  started,
  finished,
  players,
  activePlayers,
  start,
  stop,
  submitAnswer,
  continuePlayer,
} = useQuizDuel<Operation>({
  getDuration: () => config.value.gameTimer,
  getSoundEnabled: () => config.value.enableSound,
  getPlayerCount: () => (config.value.challenge === true ? 2 : 1),
})

const columns = [
  { key: 'expression', label: 'Operazione' },
  { key: 'answer', label: 'Risultato' },
]

const resultRows = computed(() =>
  questions.value.map((operation) => ({
    expression: operation.expression,
    answer: operation.correctAnswer,
  })),
)

watch(
  () => players[0].current,
  () => {
    answers[0] = ''
  },
)

watch(
  () => players[1].current,
  () => {
    answers[1] = ''
  },
)

watch(finished, (value) => {
  showResults.value = value
})

watch(
  [started, showResults],
  ([playing, results]) => {
    setFocused(playing || results)
  },
  { immediate: true },
)

function buildPool(): Pair[] {
  let all: Pair[] = []
  if (config.value.amici) all = all.concat(AMICI_DEL_DIECI)
  if (config.value.entroDieci) all = all.concat(ENTRO_DIECI)
  if (config.value.uguali) all = all.concat(NUMERI_UGUALI)
  if (config.value.finoVenti) all = all.concat(FINO_VENTI)

  const seen = new Set<string>()
  const unique: Pair[] = []
  for (const pair of all) {
    const key = `${pair[0]},${pair[1]}`
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(pair)
    }
  }

  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[unique[i], unique[j]] = [unique[j], unique[i]]
  }
  return unique
}

function buildQuestions(): Operation[] {
  const pool = buildPool()
  const questions: Operation[] = []
  while (questions.length < MAX_OPERATIONS && pool.length > 0) {
    const pair = pool.pop() as Pair
    questions.push({
      expression: `${pair[0]} + ${pair[1]}`,
      correctAnswer: pair[0] + pair[1],
    })
  }
  return questions
}

function toggleConfig() {
  showConfig.value = !showConfig.value
}

function startGame() {
  const anyCategory =
    config.value.amici || config.value.entroDieci || config.value.uguali || config.value.finoVenti
  if (!anyCategory) {
    showConfig.value = true
    return
  }

  showResults.value = false
  start(buildQuestions())
}

function normalize(value: number | string | null): string {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .trim()
}

function submit(playerId: number) {
  const player = players[playerId]
  if (!player.current || !started.value || !answers[playerId].trim()) return
  const correct = normalize(answers[playerId]) === normalize(player.current.correctAnswer)
  submitAnswer(playerId, correct)
}

function stopGame() {
  stop()
}

function restartGame() {
  startGame()
}
</script>

<template>
  <GameLayout
    title="Somme a memoria"
    emoji="➕"
    subtitle="Amici del 10, numeri uguali e somme entro il 20"
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel :open="showConfig" title="Configurazione" max-width="max-w-xl" @close="toggleConfig">
        <div class="space-y-4">
          <div class="grid gap-2 sm:grid-cols-2">
            <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
              <input v-model="config.amici" type="checkbox" class="fun-check" />
              <span class="font-semibold text-slate-700">Amici del 10</span>
            </label>
            <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
              <input v-model="config.entroDieci" type="checkbox" class="fun-check" />
              <span class="font-semibold text-slate-700">A memoria entro il 10</span>
            </label>
            <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
              <input v-model="config.uguali" type="checkbox" class="fun-check" />
              <span class="font-semibold text-slate-700">Numeri uguali</span>
            </label>
            <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
              <input v-model="config.finoVenti" type="checkbox" class="fun-check" />
              <span class="font-semibold text-slate-700">A memoria fino a 20</span>
            </label>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-slate-700">
              Tempo per operazione: {{ config.gameTimer }}s
            </label>
            <input
              v-model.number="config.gameTimer"
              type="range"
              min="5"
              max="30"
              class="w-full accent-brand-600"
            />
          </div>
          <SoundToggle v-model="config.enableSound" />
          <ChallengeToggle v-model="config.challenge" />
          <p v-if="config.challenge" class="text-sm text-slate-500">
            In modalità Sfida ogni giocatore ha la sua tastiera e il suo tempo.
          </p>
        </div>
      </ConfigPanel>
    </template>

    <div class="grid h-full min-h-0 gap-2" :class="duel ? 'lg:grid-cols-2' : ''">
      <GamePlayerPanel
        v-for="player in activePlayers"
        :key="player.id"
        :player="player"
        :label="duel ? `Giocatore ${player.id + 1}` : 'Giocatore'"
        :duel="duel"
        timer-variant="amber"
        shape="dot"
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div class="animate-pop font-display text-5xl font-bold text-slate-800 sm:text-6xl">
            {{ player.current.expression }}
          </div>
          <div class="mt-2 flex w-full max-w-md items-center gap-2">
            <input
              v-model="answers[player.id]"
              class="fun-input text-center"
              type="text"
              inputmode="none"
              placeholder="Inserisci il risultato"
              @keyup.enter="submit(player.id)"
            />
            <GameButton
              variant="primary"
              :disabled="!answers[player.id]"
              @click="submit(player.id)"
            >
              Invio
            </GameButton>
          </div>
          <TouchKeyboard
            v-if="!player.feedback"
            v-model="answers[player.id]"
            layout="numeric"
          />
        </template>
        <div v-else-if="player.finished" class="text-xl font-bold text-brand-700">
          ✅ Somme completate!
        </div>
        <div v-else class="text-lg text-slate-500">
          Premi <strong>Inizia</strong> per giocare! 🚀
        </div>
      </GamePlayerPanel>
    </div>

    <template #controls>
      <GameControls
        :started="started"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      >
        <GameButton v-if="finished" variant="secondary" size="lg" @click="showResults = true">
          📊 Risultati
        </GameButton>
      </GameControls>
    </template>

    <template #results>
      <GameResultsOverlay
        :open="showResults"
        title="Risultati somme"
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="duel" />
        <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
