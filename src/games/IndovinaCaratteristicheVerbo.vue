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

const modeLabels = new Map<string, string>(
  guessOptions.modes.map((option) => [option.value, option.label]),
)
const singularPersons = guessOptions.persons.filter((option) => Number(option.value) < 3)
const pluralPersons = guessOptions.persons.filter((option) => Number(option.value) >= 3)

watch(
  () => [...config.value.guessFields],
  (fields) => {
    if (fields.includes('tense') && !fields.includes('mode')) {
      config.value.guessFields = ['mode', ...fields]
    }
  },
  { immediate: true },
)

function visibleTenses(playerId: number) {
  const mode = selections[playerId].mode
  return mode
    ? guessOptions.tenses.filter((option) => option.value.startsWith(`${mode}-`))
    : guessOptions.tenses
}

function personOrdinal(value: number | string): string {
  return `${(Number(value) % 3) + 1}ª`
}

function tenseLabel(playerId: number, label: string): string {
  const mode = selections[playerId].mode
  const modeLabel = modeLabels.get(mode)
  if (!modeLabel || !label.startsWith(`${modeLabel} `)) return label
  const shortLabel = label.slice(modeLabel.length + 1)
  return shortLabel.charAt(0).toUpperCase() + shortLabel.slice(1)
}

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
  const extractedMode = config.value.modes.length === 1 ? config.value.modes[0] : ''
  const extractedPerson = config.value.persons.length === 1 ? String(config.value.persons[0]) : ''
  const extractedConjugations = [
    ...new Set(config.value.conjugations.map((conjugation) => verbConjugationGroup(conjugation))),
  ]
  const extractedConjugation =
    extractedConjugations.length === 1 ? extractedConjugations[0] : ''
  selections[playerId] = {
    mode: extractedMode,
    tense: '',
    person: extractedPerson,
    conjugation: extractedConjugation,
  }
}

function choose(playerId: number, field: VerbGuessField, value: string) {
  const current = selections[playerId][field]
  const next = current === value ? '' : value
  selections[playerId][field] = next

  if (field === 'mode' && selections[playerId].tense) {
    if (!next || !selections[playerId].tense.startsWith(`${next}-`)) {
      selections[playerId].tense = ''
    }
  }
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
        :class="duel ? 'verb-guess-panel--duel' : ''"
        @continue="continuePlayer(player.id)"
      >
        <template v-if="player.current">
          <div class="verb-guess-prompt animate-pop">
            <p class="text-sm font-semibold uppercase tracking-wide text-slate-400">
              Forma verbale
            </p>
            <p class="font-display text-4xl font-bold text-slate-800 sm:text-5xl">
              {{ player.current.correctAnswer }}
            </p>
            <p class="mt-1 text-slate-500">Quali caratteristiche ha questa forma?</p>
          </div>

          <div
            class="guess-fields w-full text-left"
            :class="duel ? 'guess-fields--duel' : ''"
          >
            <div
              v-if="config.guessFields.includes('mode')"
              class="guess-card guess-card--mode rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Modo</p>
              <div class="space-y-1">
                <label
                  v-for="option in guessOptions.modes"
                  :key="option.value"
                  class="guess-option flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                  :class="
                    selections[player.id].mode === option.value ? 'bg-brand-100' : ''
                  "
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
              class="guess-card guess-card--tense rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <div class="mb-2 flex items-baseline justify-between gap-2">
                <p class="font-semibold text-slate-700">Tempo</p>
                <span class="text-[11px] font-semibold uppercase tracking-wide text-brand-500">
                  {{
                    modeLabels.get(selections[player.id].mode) ?? 'Tutti i modi'
                  }}
                </span>
              </div>
              <div class="guess-options-grid">
                <label
                  v-for="option in visibleTenses(player.id)"
                  :key="option.value"
                  class="guess-option flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                  :class="
                    selections[player.id].tense === option.value ? 'bg-brand-100' : ''
                  "
                >
                  <input
                    type="checkbox"
                    class="fun-check"
                    :checked="selections[player.id].tense === option.value"
                    @change="choose(player.id, 'tense', option.value)"
                  />
                  <span class="text-sm text-slate-700">
                    {{ tenseLabel(player.id, option.label) }}
                  </span>
                </label>
              </div>
            </div>

            <div
              v-if="config.guessFields.includes('person')"
              class="guess-card guess-card--person rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Persona</p>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <p class="person-heading">Plurale</p>
                  <label
                    v-for="option in pluralPersons"
                    :key="option.value"
                    class="guess-option flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                    :class="
                      selections[player.id].person === String(option.value)
                        ? 'bg-brand-100'
                        : ''
                    "
                    :title="option.label"
                  >
                    <input
                      type="checkbox"
                      class="fun-check"
                      :aria-label="option.label"
                      :checked="selections[player.id].person === String(option.value)"
                      @change="choose(player.id, 'person', String(option.value))"
                    />
                    <span class="text-sm font-bold text-slate-700">
                      {{ personOrdinal(option.value) }}
                    </span>
                  </label>
                </div>
                <div>
                  <p class="person-heading">Singolare</p>
                  <label
                    v-for="option in singularPersons"
                    :key="option.value"
                    class="guess-option flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                    :class="
                      selections[player.id].person === String(option.value)
                        ? 'bg-brand-100'
                        : ''
                    "
                    :title="option.label"
                  >
                    <input
                      type="checkbox"
                      class="fun-check"
                      :aria-label="option.label"
                      :checked="selections[player.id].person === String(option.value)"
                      @change="choose(player.id, 'person', String(option.value))"
                    />
                    <span class="text-sm font-bold text-slate-700">
                      {{ personOrdinal(option.value) }}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div
              v-if="config.guessFields.includes('conjugation')"
              class="guess-card guess-card--conjugation rounded-2xl bg-brand-50 p-2 sm:p-3"
            >
              <p class="mb-2 font-semibold text-slate-700">Coniugazione</p>
              <div class="space-y-1">
                <label
                  v-for="option in guessOptions.conjugations"
                  :key="option.value"
                  class="guess-option flex cursor-pointer items-center gap-2 rounded-lg px-1 py-0.5 hover:bg-brand-100"
                  :class="
                    selections[player.id].conjugation === option.value
                      ? 'bg-brand-100'
                      : ''
                  "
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

<style scoped>
.guess-fields {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 0.5rem;
  width: 100%;
}

.guess-card {
  flex: 1 1 180px;
  min-width: 0;
}

.guess-card--tense {
  flex: 2.2 1 390px;
}

.guess-card--person {
  flex: 1 1 210px;
}

.guess-card--conjugation {
  flex: 1 1 180px;
}

.guess-options-grid {
  columns: 2;
  column-gap: 0.5rem;
}

.guess-options-grid .guess-option {
  margin-bottom: 0.15rem;
  break-inside: avoid;
}

.person-heading {
  margin-bottom: 0.2rem;
  padding-left: 0.25rem;
  color: #a8a29e;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@media (max-width: 480px) {
  .guess-card--tense {
    flex-basis: 100%;
  }

  .guess-options-grid {
    columns: 1;
  }
}

@media (max-height: 820px) {
  .guess-fields--duel {
    gap: 0.25rem;
  }

  .guess-fields--duel .guess-card {
    padding: 6px 7px;
  }

  .guess-fields--duel .guess-card > p {
    margin-bottom: 2px;
  }

  .guess-fields--duel .guess-option {
    padding-top: 0;
    padding-bottom: 0;
    margin-bottom: 0;
  }

  .guess-fields--duel .guess-option span {
    font-size: 12px;
    line-height: 1.2;
  }

  .guess-fields--duel .fun-check {
    width: 15px;
    height: 15px;
  }

  .guess-fields--duel .person-heading {
    margin-bottom: 1px;
  }

  .verb-guess-panel--duel .verb-guess-prompt .font-display {
    font-size: 28px;
    line-height: 1.1;
  }
}
</style>
