<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import GameScoreSummary from '@/components/game/GameScoreSummary.vue'
import ResultsTable from '@/components/game/ResultsTable.vue'
import OperazioniConfigFields from '@/components/game/OperazioniConfigFields.vue'
import TouchKeyboard from '@/components/game/TouchKeyboard.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import { useAnswerFocus } from '@/composables/useAnswerFocus'
import { useGameFocus } from '@/composables/useGameFocus'
import { useQuizDuel } from '@/composables/useQuizDuel'
import { usePersistentState } from '@/composables/usePersistentState'
import { createTimeoutFeedback } from '@/utils/gameScore'
import {
  DEFAULT_OPERAZIONI_CONFIG,
  type OperazioniConfig,
} from '@/utils/gameConfig'
import { generateOperation, resetOperations, type Operation } from '@/utils/generateOperation'

const config = usePersistentState<OperazioniConfig>(
  'operazioni-config',
  DEFAULT_OPERAZIONI_CONFIG,
)
if (typeof config.value.challenge !== 'boolean') {
  config.value.challenge = false
}
if (typeof config.value.differentOrder !== 'boolean') {
  config.value.differentOrder = false
}

watch(
  () => config.value.challenge,
  (challenge) => {
    if (challenge) config.value.digitalAnswer = true
  },
)

const showConfig = ref(false)
const showResults = ref(false)
const answers = reactive<Record<number, string>>({ 0: '', 1: '' })
const duel = computed(() => config.value.challenge === true)
const allowPlusKey = computed(
  () =>
    config.value.sectionEnabled.Divisioni &&
    config.value.selectedOptions.Divisioni.includes('DivResto'),
)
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
  getTimeoutFeedback: (operation) => {
    if (!config.value.digitalAnswer && !duel.value) return null
    return {
      ...createTimeoutFeedback(),
      correctAnswer:
        operation.correctAnswer === null ? undefined : String(operation.correctAnswer),
    }
  },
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

function startGame() {
  showResults.value = false
  resetOperations()
  const operations = Array.from({ length: config.value.operationsCount }, () =>
    generateOperation(config.value.selectedOptions),
  )
  start(operations)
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
  submitAnswer(playerId, correct, player.current.correctAnswer)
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
    title="Operazioni"
    emoji="🔢"
    subtitle="Addizioni, sottrazioni, moltiplicazioni e divisioni a tempo"
    fit
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel :open="showConfig" title="Configurazione" @close="toggleConfig">
        <OperazioniConfigFields v-model="config" />
      </ConfigPanel>
    </template>

    <div class="grid min-h-0 flex-1 gap-2" :class="duel ? 'lg:grid-cols-2' : ''">
      <GamePlayerPanel
        v-for="player in activePlayers"
        :key="player.id"
        :player="player"
        :label="duel ? `Giocatore ${player.id + 1}` : 'Giocatore'"
        :duel="duel"
        timer-variant="green"
        shape="dot"
        fill
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div class="animate-pop font-display text-5xl font-bold text-slate-800 sm:text-6xl">
            {{ player.current.expression }}
          </div>
          <div
            v-if="config.digitalAnswer || duel"
            class="mt-2 flex w-full max-w-md items-center gap-2"
          >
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
            v-if="(config.digitalAnswer || duel) && !player.feedback"
            v-model="answers[player.id]"
            layout="numeric"
            :allow-plus="allowPlusKey"
          />
          <p v-else-if="!config.digitalAnswer && !duel" class="text-sm text-slate-500">
            Risolvi a mente: il tempo scorre!
          </p>
        </template>
        <div v-else-if="player.finished" class="text-xl font-bold text-brand-700">
          ✅ Giocata completata!
        </div>
        <div v-else class="text-lg text-slate-500">
          Premi <strong>Inizia</strong> per cominciare! 🚀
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
        title="Risultati operazioni"
        wide
        @close="showResults = false"
      >
        <div class="grid gap-3 lg:grid-cols-[minmax(13rem,16rem)_minmax(0,1fr)]">
          <GameScoreSummary :players="activePlayers" :duel="duel" compact />
          <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" compact split />
        </div>
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
