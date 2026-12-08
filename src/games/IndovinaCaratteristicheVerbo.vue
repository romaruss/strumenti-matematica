<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GamePlayerPanel from '@/components/game/GamePlayerPanel.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import GameScoreSummary from '@/components/game/GameScoreSummary.vue'
import ResultsTable from '@/components/game/ResultsTable.vue'
import VerbGuessConfigFields from '@/components/game/VerbGuessConfigFields.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import { useGameFocus } from '@/composables/useGameFocus'
import { useVerbGame } from '@/composables/useVerbGame'
import {
  buildAllVerbGuessOptions,
  createDefaultVerbGuessConfig,
  verbConjugationGroup,
  VERB_CONJUGATION_GROUPS,
  type VerbConjugation,
  type VerbGuessConfig,
  type VerbGuessField,
  type VerbQuestion,
} from '@/utils/generateVerb'

type GuessSelection = Record<VerbGuessField, string>

const {
  config,
  showConfig,
  duel,
  started,
  finished,
  questions,
  players,
  activePlayers,
  configError,
  startGame,
  stopGame,
  restartGame,
  toggleConfig,
  submitAnswer,
  continuePlayer,
} = useVerbGame<VerbGuessConfig>('verbi-caratteristiche-config', {
  createConfig: createDefaultVerbGuessConfig,
  validateConfig: (value) =>
    value.guessFields.length ? null : 'Seleziona almeno una caratteristica da indovinare.',
})

const guessOptions = buildAllVerbGuessOptions()
const selections = reactive<GuessSelection[]>([
  { mode: '', tense: '', person: '', conjugation: '' },
  { mode: '', tense: '', person: '', conjugation: '' },
])
const showResults = ref(false)
const { setFocused } = useGameFocus()

const columns = [
  { key: 'form', label: 'Forma' },
  { key: 'mode', label: 'Modo' },
  { key: 'tense', label: 'Tempo' },
  { key: 'person', label: 'Persona' },
  { key: 'conjugation', label: 'Coniugazione' },
]

const resultRows = computed(() =>
  questions.value.map((question) => ({
    form: question.correctAnswer,
    mode: question.modeLabel,
    tense: question.tenseLabel,
    person: question.personLabel,
    conjugation: conjugationLabel(question.conjugation),
  })),
)

watch(
  () => players[0].current,
  () => {
    resetSelection(0)
  },
)

watch(
  () => players[1].current,
  () => {
    resetSelection(1)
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

function resetSelection(playerId: number) {
  selections[playerId] = { mode: '', tense: '', person: '', conjugation: '' }
}

function choose(playerId: number, field: VerbGuessField, value: string) {
  selections[playerId][field] = selections[playerId][field] === value ? '' : value
}

function conjugationLabel(conjugation: VerbConjugation): string {
  const group = verbConjugationGroup(conjugation)
  return VERB_CONJUGATION_GROUPS.find((item) => item.id === group)?.label ?? group
}

function isFieldCorrect(playerId: number, field: VerbGuessField, question: VerbQuestion): boolean {
  if (field === 'mode') return selections[playerId].mode === question.mode
  if (field === 'tense') return selections[playerId].tense === question.tense
  if (field === 'person') return selections[playerId].person === String(question.person)
  return selections[playerId].conjugation === verbConjugationGroup(question.conjugation)
}

function canSubmit(playerId: number): boolean {
  const player = players[playerId]
  return (
    !!player.current &&
    started.value &&
    config.value.guessFields.length > 0 &&
    config.value.guessFields.every((field) => selections[playerId][field] !== '')
  )
}

function checkAnswer(playerId: number) {
  const player = players[playerId]
  const question = player.current
  if (!question || !canSubmit(playerId)) return
  submitAnswer(
    playerId,
    config.value.guessFields.every((field) => isFieldCorrect(playerId, field, question)),
  )
}
</script>

<template>
  <GameLayout
    title="Indovina le caratteristiche"
    emoji="🔎"
    subtitle="Leggi la forma verbale e riconosci le sue caratteristiche"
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
        <VerbGuessConfigFields v-model="config" />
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
        timer-variant="amber"
        shape="dot"
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div class="animate-pop">
            <p class="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Forma verbale
            </p>
            <p class="font-display text-4xl font-bold text-slate-800 sm:text-5xl">
              {{ player.current.correctAnswer }}
            </p>
            <p class="mt-1 text-slate-500">Quali caratteristiche ha questa forma?</p>
          </div>

          <div
            class="grid w-full gap-2 text-left"
            :class="duel ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'"
          >
            <div
              v-if="config.guessFields.includes('mode')"
              class="rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Modo</p>
              <div class="max-h-32 space-y-1 overflow-y-auto pr-1">
                <label
                  v-for="option in guessOptions.modes"
                  :key="option.value"
                  class="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                >
                  <input
                    type="checkbox"
                    class="fun-check"
                    :checked="selections[player.id].mode === option.value"
                    @change="choose(player.id, 'mode', option.value)"
                  />
                  <span class="text-sm text-slate-700">{{ option.label }}</span>
                </label>
              </div>
            </div>

            <div
              v-if="config.guessFields.includes('tense')"
              class="rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Tempo</p>
              <div class="max-h-36 space-y-1 overflow-y-auto pr-1">
                <label
                  v-for="option in guessOptions.tenses"
                  :key="option.value"
                  class="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                >
                  <input
                    type="checkbox"
                    class="fun-check"
                    :checked="selections[player.id].tense === option.value"
                    @change="choose(player.id, 'tense', option.value)"
                  />
                  <span class="text-sm text-slate-700">{{ option.label }}</span>
                </label>
              </div>
            </div>

            <div
              v-if="config.guessFields.includes('person')"
              class="rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Persona</p>
              <div class="max-h-32 space-y-1 overflow-y-auto pr-1">
                <label
                  v-for="option in guessOptions.persons"
                  :key="option.value"
                  class="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                >
                  <input
                    type="checkbox"
                    class="fun-check"
                    :checked="selections[player.id].person === String(option.value)"
                    @change="choose(player.id, 'person', String(option.value))"
                  />
                  <span class="text-sm text-slate-700">{{ option.label }}</span>
                </label>
              </div>
            </div>

            <div
              v-if="config.guessFields.includes('conjugation')"
              class="rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Coniugazione</p>
              <div class="max-h-32 space-y-1 overflow-y-auto pr-1">
                <label
                  v-for="option in guessOptions.conjugations"
                  :key="option.value"
                  class="flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                >
                  <input
                    type="checkbox"
                    class="fun-check"
                    :checked="selections[player.id].conjugation === option.value"
                    @change="choose(player.id, 'conjugation', option.value)"
                  />
                  <span class="text-sm text-slate-700">{{ option.label }}</span>
                </label>
              </div>
            </div>
          </div>

          <GameButton
            variant="primary"
            size="lg"
            :disabled="!canSubmit(player.id)"
            @click="checkAnswer(player.id)"
          >
            Conferma
          </GameButton>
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
        title="Risultati caratteristiche"
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="duel" />
        <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
