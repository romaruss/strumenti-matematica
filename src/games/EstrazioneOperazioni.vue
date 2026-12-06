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
import {
  generateOperation,
  resetOperations,
  type Operation,
  type SelectedOptions,
} from '@/utils/generateOperation'

interface Config {
  sectionEnabled: Record<keyof SelectedOptions, boolean>
  selectedOptions: SelectedOptions
  enableSound: boolean
  operationsCount: number
  digitalAnswer: boolean
  gameTimer: number
  challenge: boolean
}

const defaultConfig: Config = {
  sectionEnabled: { Addizioni: true, Sottrazioni: true, Moltiplicazioni: true, Divisioni: true },
  selectedOptions: { Addizioni: [], Sottrazioni: [], Moltiplicazioni: [], Divisioni: [] },
  enableSound: false,
  operationsCount: 5,
  digitalAnswer: false,
  gameTimer: 10,
  challenge: false,
}

const config = usePersistentState<Config>('operazioni-config', defaultConfig)
if (typeof config.value.challenge !== 'boolean') {
  config.value.challenge = false
}

watch(
  () => config.value.challenge,
  (challenge) => {
    if (challenge) config.value.digitalAnswer = true
  },
)

const sectionKeys = ['Addizioni', 'Sottrazioni', 'Moltiplicazioni', 'Divisioni'] as const

const configOptions: Record<keyof SelectedOptions, { name: string; label: string }[]> = {
  Addizioni: [
    { name: 'Add10', label: 'Addizioni entro il 10' },
    { name: 'Add20', label: 'Addizioni entro il 20' },
    { name: 'Add100', label: 'Addizioni entro il 100' },
    { name: 'FirstAddendTens', label: 'Primo addendo solo decine tonde' },
    { name: 'SecondAddendTens', label: 'Secondo addendo solo decine tonde' },
    { name: 'ThreeAddends', label: 'Tre addendi' },
    { name: 'ThirdAddendTens', label: 'Terzo addendo solo decine tonde' },
  ],
  Sottrazioni: [
    { name: 'Sub10', label: 'Sottrazioni entro il 10' },
    { name: 'Sub20', label: 'Sottrazioni entro il 20' },
    { name: 'Sub100', label: 'Sottrazioni entro il 100' },
  ],
  Moltiplicazioni: [
    { name: 'MultTab', label: 'Moltiplicazioni entro le tabelline' },
    { name: 'MultNoCarry', label: 'Moltiplicazioni senza riporto' },
    { name: 'MultCarry', label: 'Moltiplicazioni con riporto' },
  ],
  Divisioni: [
    { name: 'DivTabelline', label: 'Divisioni delle tabelline' },
    { name: 'DivNoResto', label: 'Divisioni in riga senza resto' },
    { name: 'DivResto', label: 'Divisioni in riga con resto' },
    { name: 'DivRestoInt', label: 'Divisioni in riga con resto interno' },
  ],
}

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

function isChildDisabled(key: keyof SelectedOptions, optionName: string): boolean {
  if (!config.value.sectionEnabled[key]) return true
  if (
    key === 'Addizioni' &&
    ['FirstAddendTens', 'SecondAddendTens', 'ThreeAddends', 'ThirdAddendTens'].includes(optionName)
  ) {
    return !config.value.selectedOptions.Addizioni.includes('Add100')
  }
  return false
}

watch(
  () => config.value.selectedOptions.Addizioni.slice(),
  (value) => {
    if (value.includes('Add100')) return
    const filtered = value.filter(
      (option) =>
        !['FirstAddendTens', 'SecondAddendTens', 'ThreeAddends', 'ThirdAddendTens'].includes(
          option,
        ),
    )
    if (filtered.length !== value.length) {
      config.value.selectedOptions.Addizioni = filtered
    }
  },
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
    title="Operazioni"
    emoji="🔢"
    subtitle="Addizioni, sottrazioni, moltiplicazioni e divisioni a tempo"
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="started" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel :open="showConfig" title="Configurazione" @close="toggleConfig">
        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="key in sectionKeys" :key="key" class="rounded-2xl bg-brand-50 p-4">
            <label class="mb-2 flex items-center gap-2">
              <input v-model="config.sectionEnabled[key]" type="checkbox" class="fun-check" />
              <h4 class="font-display text-lg font-bold text-brand-700">{{ key }}</h4>
            </label>
            <label
              v-for="option in configOptions[key]"
              :key="option.name"
              class="ml-6 flex cursor-pointer items-center gap-2 py-1"
            >
              <input
                v-model="config.selectedOptions[key]"
                type="checkbox"
                class="fun-check"
                :value="option.name"
                :disabled="isChildDisabled(key, option.name)"
              />
              <span
                class="text-slate-600"
                :class="{ 'opacity-40': isChildDisabled(key, option.name) }"
              >
                {{ option.label }}
              </span>
            </label>
          </div>
        </div>

        <div class="mt-5 grid gap-4 rounded-2xl bg-fun-amber/10 p-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block font-semibold text-slate-700">Quante operazioni</label>
            <select v-model.number="config.operationsCount" class="fun-input">
              <option v-for="n in [5, 10, 15, 20]" :key="n" :value="n">{{ n }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-slate-700">
              Tempo per operazione: {{ config.gameTimer }}s
            </label>
            <input
              v-model.number="config.gameTimer"
              type="range"
              min="1"
              max="30"
              class="w-full accent-brand-600"
            />
          </div>
          <label class="flex items-center gap-2">
            <input v-model="config.digitalAnswer" type="checkbox" class="fun-check" />
            <span class="font-semibold text-slate-700">Risposta digitale</span>
          </label>
          <div class="flex items-center">
            <SoundToggle v-model="config.enableSound" />
          </div>
        </div>

        <div class="mt-4">
          <ChallengeToggle v-model="config.challenge" />
          <p v-if="config.challenge" class="mt-2 text-sm text-slate-500">
            In modalità Sfida la risposta digitale è sempre attiva per entrambi i giocatori.
          </p>
          <p v-else-if="!config.digitalAnswer" class="mt-2 text-sm text-slate-500">
            Attiva “Risposta digitale” per feedback immediato e punteggio.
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
        timer-variant="green"
        shape="dot"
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
        @close="showResults = false"
      >
        <GameScoreSummary :players="activePlayers" :duel="duel" />
        <ResultsTable title="Risposte corrette" :columns="columns" :rows="resultRows" />
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
