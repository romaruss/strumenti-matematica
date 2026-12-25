<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import GameScoreSummary from '@/components/game/GameScoreSummary.vue'
import ArmadioBoard from '@/components/game/ArmadioBoard.vue'
import ArmadioConfigFields from '@/components/game/ArmadioConfigFields.vue'
import TouchKeyboard from '@/components/game/TouchKeyboard.vue'
import TimeBar from '@/components/game/TimeBar.vue'
import ProgressDots from '@/components/game/ProgressDots.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import { useAnswerFocus } from '@/composables/useAnswerFocus'
import { useGameFocus } from '@/composables/useGameFocus'
import { useQuizDuel } from '@/composables/useQuizDuel'
import { usePersistentState } from '@/composables/usePersistentState'
import { shuffleWithSeed } from '@/lib/shuffle'
import { DEFAULT_ARMADIO_CONFIG, type ArmadioConfig } from '@/utils/gameConfig'

interface ArmadioQuestion {
  index: number
  answer: string
}

const config = usePersistentState<ArmadioConfig>('armadio-config', DEFAULT_ARMADIO_CONFIG)

if (typeof config.value.digitalAnswer !== 'boolean') config.value.digitalAnswer = false
if (typeof config.value.challenge !== 'boolean') config.value.challenge = false
if (typeof config.value.differentOrder !== 'boolean') config.value.differentOrder = false
if (config.value.challenge) config.value.digitalAnswer = true

watch(
  () => config.value.challenge,
  (challenge) => {
    if (challenge) config.value.digitalAnswer = true
  },
)

const showConfig = ref(false)
const showResults = ref(false)
const resultShown = ref(false)
const answers = reactive<Record<number, string>>({ 0: '', 1: '' })
const duel = computed(() => config.value.challenge === true)
const digitalMode = computed(() => config.value.digitalAnswer || duel.value)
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
} = useQuizDuel<ArmadioQuestion>({
  getDuration: () => config.value.gameTimer,
  getSoundEnabled: () => config.value.enableSound,
  getPlayerCount: () => (config.value.challenge === true ? 2 : 1),
  getDifferentOrder: () => config.value.differentOrder,
})

const extractedIndices = computed(() => new Set(questions.value.map((question) => question.index)))
const extractedNumbers = computed(() =>
  questions.value.map((question) => question.answer).join(', '),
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

function buildQuestions(): ArmadioQuestion[] {
  const seed = Math.floor(Math.random() * 2 ** 32)
  const indices = shuffleWithSeed(
    Array.from({ length: 100 }, (_, index) => index),
    seed,
  ).slice(0, config.value.dotCount)

  return indices.map((index) => ({ index, answer: String(index + 1) }))
}

function startGame() {
  showResults.value = false
  resultShown.value = false
  answers[0] = ''
  answers[1] = ''
  start(buildQuestions())
}

function stopGame() {
  showResults.value = false
  resultShown.value = false
  stop()
}

function restartGame() {
  startGame()
}

function normalize(value: number | string | null): string {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .trim()
}

function submit(playerId: number) {
  const player = players[playerId]
  if (!player.current || !started.value || !answers[playerId].trim()) return
  const correct = normalize(answers[playerId]) === normalize(player.current.answer)
  submitAnswer(playerId, correct)
}

function revealResults() {
  resultShown.value = true
}
</script>

<template>
  <GameLayout
    title="Armadio del 100"
    emoji="🎯"
    subtitle="Estrai i numeri nascosti nella griglia del 100"
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel
        :open="showConfig"
        title="Configurazione"
        max-width="max-w-xl"
        @close="toggleConfig"
      >
        <ArmadioConfigFields v-model="config" />
      </ConfigPanel>
    </template>

    <div
      v-if="!digitalMode"
      class="mx-auto my-auto w-full max-w-[min(42rem,calc(100dvh_-_12rem))] shrink-0"
    >
      <ArmadioBoard
        :highlight="players[0].current?.index ?? -1"
        :reveal-numbers="resultShown"
        :extracted="extractedIndices"
      />
    </div>

    <div v-else class="grid h-full min-h-0 gap-2" :class="duel ? 'lg:grid-cols-2' : ''">
      <GamePlayerPanel
        v-for="player in activePlayers"
        :key="player.id"
        :player="player"
        :label="duel ? `Giocatore ${player.id + 1}` : 'Giocatore'"
        :duel="duel"
        timer-variant="blue"
        shape="square"
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div
            class="flex w-full flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-center"
          >
            <div
              class="w-full"
              :class="duel ? 'max-w-[16rem] sm:max-w-[18rem]' : 'max-w-[18rem] sm:max-w-[22rem]'"
            >
              <ArmadioBoard :highlight="player.current.index" />
            </div>

            <div
              class="flex w-full flex-col items-center gap-2"
              :class="duel ? 'max-w-[18rem]' : 'max-w-sm'"
            >
              <p class="text-sm font-semibold text-slate-500">
                Qual è il numero del pallino rosso?
              </p>
              <div class="flex w-full items-center gap-2">
                <input
                  :ref="(el) => bindInput(player.id, el)"
                  v-model="answers[player.id]"
                  class="fun-input text-center"
                  type="text"
                  inputmode="none"
                  placeholder="Inserisci il numero"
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
            </div>
          </div>
        </template>
        <div v-else-if="player.finished" class="text-xl font-bold text-brand-700">
          ✅ Estrazione completata!
        </div>
        <div v-else class="text-lg text-slate-500">
          Premi <strong>Inizia</strong> per cominciare! 🚀
        </div>
      </GamePlayerPanel>
    </div>

    <template #timer>
      <div v-if="!digitalMode" class="flex items-center gap-3">
        <span class="text-xl">⏱️</span>
        <TimeBar :progress="players[0].progress" variant="blue" />
        <span class="w-10 text-right font-bold text-slate-600">{{ players[0].remaining }}s</span>
      </div>
    </template>

    <template #progress>
      <ProgressDots v-if="!digitalMode" :statuses="players[0].progressArray" shape="square" />
    </template>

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
        title="Risultati estrazione"
        @close="showResults = false"
      >
        <GameScoreSummary v-if="digitalMode" :players="activePlayers" :duel="duel" />
        <div class="mt-4 text-center">
          <p class="text-xl font-bold text-brand-700">🎉 Estrazione completata!</p>
          <GameButton v-if="!resultShown" variant="warning" class="mt-4" @click="revealResults">
            👀 Mostra i numeri
          </GameButton>
          <p v-if="resultShown" class="mt-4 text-lg font-semibold text-slate-600">
            Numeri estratti: {{ extractedNumbers }}
          </p>
        </div>
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
