<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import GameScoreSummary from '@/components/game/GameScoreSummary.vue'
import ResultsTable from '@/components/game/ResultsTable.vue'
import TabellineConfigFields from '@/components/game/TabellineConfigFields.vue'
import TouchKeyboard from '@/components/game/TouchKeyboard.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import { useAnswerFocus } from '@/composables/useAnswerFocus'
import { useGameFocus } from '@/composables/useGameFocus'
import { useQuizDuel } from '@/composables/useQuizDuel'
import { usePersistentState } from '@/composables/usePersistentState'
import { DEFAULT_TABELLINE_CONFIG, type TabellineConfig } from '@/utils/gameConfig'
import type { Operation } from '@/utils/generateOperation'

const MAX_OPERATIONS = 10

const config = usePersistentState<TabellineConfig>(
  'tabelline-config',
  DEFAULT_TABELLINE_CONFIG,
)

if (typeof config.value.challenge !== 'boolean') {
  config.value.challenge = false
}
if (typeof config.value.differentOrder !== 'boolean') {
  config.value.differentOrder = false
}

const showConfig = ref(false)
const showResults = ref(false)
const answers = reactive<Record<number, string>>({ 0: '', 1: '' })
const duel = computed(() => config.value.challenge === true)
const { setFocused } = useGameFocus()
const { bindInput, focusInput } = useAnswerFocus()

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
  getDifferentOrder: () => config.value.differentOrder,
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
    focusInput(0)
  },
)

watch(
  () => players[1].current,
  () => {
    answers[1] = ''
    focusInput(1)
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

function toggleConfig() {
  showConfig.value = !showConfig.value
}

function buildQuestions(): Operation[] {
  return Array.from({ length: MAX_OPERATIONS }, (_, index) => {
    const table = config.value.tables[Math.floor(Math.random() * config.value.tables.length)]
    const multiplier = index + 1
    return {
      expression: `${table} × ${multiplier}`,
      correctAnswer: table * multiplier,
    }
  })
}

function startGame() {
  if (config.value.tables.length === 0) {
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
  <GameLayout title="Tabelline" emoji="✖️" subtitle="Allena le tabelline dal 2 al 9">
    <template #actions>
      <GameButton variant="secondary" :disabled="started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel :open="showConfig" title="Configurazione" max-width="max-w-xl" @close="toggleConfig">
        <TabellineConfigFields v-model="config" />
      </ConfigPanel>
    </template>

    <div class="grid h-full min-h-0 gap-2" :class="duel ? 'lg:grid-cols-2' : ''">
      <GamePlayerPanel
        v-for="player in activePlayers"
        :key="player.id"
        :player="player"
        :label="duel ? `Giocatore ${player.id + 1}` : 'Giocatore'"
        :duel="duel"
        timer-variant="pink"
        shape="square"
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div class="animate-pop font-display text-5xl font-bold text-slate-800 sm:text-6xl">
            {{ player.current.expression }}
          </div>
          <div class="mt-2 flex w-full max-w-md items-center gap-2">
            <input
              :ref="(el) => bindInput(player.id, el)"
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
          ✅ Tabelline completate!
        </div>
        <div v-else class="text-lg text-slate-500">
          Premi <strong>Inizia</strong> per allenarti! 🚀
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
        title="Risultati tabelline"
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="duel" />
        <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
