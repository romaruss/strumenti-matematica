<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import GameScoreSummary from '@/components/game/GameScoreSummary.vue'
import ResultsTable from '@/components/game/ResultsTable.vue'
import TouchKeyboard from '@/components/game/TouchKeyboard.vue'
import VerbConfigFields from '@/components/game/VerbConfigFields.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import { useAnswerFocus } from '@/composables/useAnswerFocus'
import { useGameFocus } from '@/composables/useGameFocus'
import { useVerbGame } from '@/composables/useVerbGame'
import { normalizeVerbAnswer } from '@/utils/generateVerb'

const {
  config,
  showConfig,
  duel,
  started,
  finished,
  players,
  activePlayers,
  resultRows,
  configError,
  startGame,
  stopGame,
  restartGame,
  toggleConfig,
  submitAnswer,
  continuePlayer,
} = useVerbGame('verbi-coniugazione-config')

const answers = reactive<Record<number, string>>({ 0: '', 1: '' })
const showResults = ref(false)
const { setFocused } = useGameFocus()
const { bindInput, focusInput } = useAnswerFocus()

const columns = [
  { key: 'prompt', label: 'Domanda' },
  { key: 'answer', label: 'Risposta' },
]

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

function checkAnswer(playerId: number) {
  const player = players[playerId]
  if (!player.current || !started.value || !answers[playerId].trim()) return
  const correct =
    normalizeVerbAnswer(answers[playerId]) === normalizeVerbAnswer(player.current.correctAnswer)
  submitAnswer(playerId, correct)
}
</script>

<template>
  <GameLayout
    title="Coniuga il verbo"
    emoji="✍️"
    subtitle="Scrivi la forma corretta al modo, tempo e persona indicati"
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
        max-width="max-w-2xl"
        @close="toggleConfig"
      >
        <VerbConfigFields v-model="config" />
        <p v-if="configError" class="mt-4 rounded-xl bg-fun-red/10 p-3 font-semibold text-fun-red">
          {{ configError }}
        </p>
      </ConfigPanel>
    </template>

    <div class="grid h-full min-h-0 gap-2" :class="duel ? 'lg:grid-cols-2' : ''">
      <GamePlayerPanel
        v-for="player in activePlayers"
        :key="player.id"
        :player="player"
        :label="duel ? `Giocatore ${player.id + 1}` : 'Giocatore'"
        :duel="duel"
        timer-variant="blue"
        shape="dot"
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div class="animate-pop">
            <p class="font-display text-4xl font-bold text-slate-800 sm:text-5xl">
              {{ player.current.verb }}
            </p>
            <p class="mt-2 text-lg font-semibold text-brand-700">
              {{ player.current.modeLabel }} {{ player.current.tenseLabel.toLowerCase() }}
            </p>
            <p class="text-slate-500">{{ player.current.personLabel }}</p>
          </div>

          <div class="mt-2 flex w-full max-w-md items-center gap-2">
            <input
              :ref="(el) => bindInput(player.id, el)"
              v-model="answers[player.id]"
              class="fun-input text-center"
              type="text"
              inputmode="none"
              placeholder="Scrivi la forma corretta"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              @keyup.enter="checkAnswer(player.id)"
            />
            <GameButton
              variant="primary"
              :disabled="!answers[player.id].trim()"
              @click="checkAnswer(player.id)"
            >
              Invio
            </GameButton>
          </div>
          <TouchKeyboard
            v-if="!player.feedback"
            v-model="answers[player.id]"
            layout="text"
          />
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
        title="Risultati coniugazione"
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="duel" />
        <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
