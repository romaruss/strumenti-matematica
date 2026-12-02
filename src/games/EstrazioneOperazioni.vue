<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import TimeBar from '@/components/game/TimeBar.vue'
import ProgressDots from '@/components/game/ProgressDots.vue'
import ResultsTable from '@/components/game/ResultsTable.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { useGameTimer } from '@/composables/useGameTimer'
import { useSound } from '@/composables/useSound'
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
}

const defaultConfig: Config = {
  sectionEnabled: { Addizioni: true, Sottrazioni: true, Moltiplicazioni: true, Divisioni: true },
  selectedOptions: { Addizioni: [], Sottrazioni: [], Moltiplicazioni: [], Divisioni: [] },
  enableSound: false,
  operationsCount: 5,
  digitalAnswer: false,
  gameTimer: 10,
}

const config = usePersistentState<Config>('operazioni-config', defaultConfig)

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
const gameStarted = ref(false)
const finished = ref(false)
const currentOperation = ref<Operation | null>(null)
const extractedOperations = ref<Operation[]>([])
const userAnswer = ref('')
const progressArray = ref<string[]>([])

const sound = useSound()
const timer = useGameTimer({ onTimeout: handleTimeout })
const { remaining, progress } = timer

const columns = [
  { key: 'expression', label: 'Operazione' },
  { key: 'answer', label: 'Risultato' },
]

const resultRows = computed(() =>
  extractedOperations.value.map((op) => ({
    expression: op.expression,
    answer: op.correctAnswer,
  })),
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
  resetOperations()
  gameStarted.value = true
  finished.value = false
  extractedOperations.value = []
  progressArray.value = Array(config.value.operationsCount).fill('pending')
  userAnswer.value = ''
  nextOperation()
}

function nextOperation() {
  if (extractedOperations.value.length >= config.value.operationsCount) {
    endGame()
    return
  }
  const operation = generateOperation(config.value.selectedOptions)
  currentOperation.value = operation
  extractedOperations.value.push(operation)
  progressArray.value[extractedOperations.value.length - 1] = 'active'
  userAnswer.value = ''
  if (config.value.enableSound) sound.play()
  timer.start(config.value.gameTimer)
}

function handleTimeout() {
  if (!gameStarted.value) return
  const index = extractedOperations.value.length - 1
  if (index >= 0 && progressArray.value[index] === 'active') {
    progressArray.value[index] = 'incomplete'
  }
  nextOperation()
}

function normalize(value: number | string | null): string {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .trim()
}

function submitAnswer() {
  if (!currentOperation.value || !gameStarted.value) return
  if (!userAnswer.value.trim()) return
  timer.stop()
  const index = extractedOperations.value.length - 1
  const correct =
    normalize(userAnswer.value) === normalize(currentOperation.value.correctAnswer)
  progressArray.value[index] = correct ? 'correct' : 'incorrect'
  nextOperation()
}

function stopGame() {
  timer.stop()
  gameStarted.value = false
  currentOperation.value = null
  progressArray.value = Array(config.value.operationsCount).fill('pending')
}

function endGame() {
  timer.stop()
  gameStarted.value = false
  finished.value = true
}

function restartGame() {
  finished.value = false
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
      <GameButton variant="secondary" :disabled="gameStarted" @click="toggleConfig">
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
      </ConfigPanel>
    </template>

    <div class="flex min-h-[220px] flex-col items-center justify-center gap-4 text-center">
      <template v-if="gameStarted && currentOperation">
        <div class="animate-pop font-display text-5xl font-bold text-slate-800 sm:text-6xl">
          {{ currentOperation.expression }}
        </div>
        <div v-if="config.digitalAnswer" class="mt-2 flex w-full max-w-md items-center gap-2">
          <input
            v-model="userAnswer"
            class="fun-input text-center"
            type="text"
            placeholder="Inserisci il risultato"
            @keyup.enter="submitAnswer"
          />
          <GameButton variant="primary" :disabled="!userAnswer" @click="submitAnswer">
            Invio
          </GameButton>
        </div>
      </template>
      <div v-else-if="finished" class="text-2xl font-bold text-brand-700">
        🎉 Complimenti, hai finito!
      </div>
      <div v-else class="text-lg text-slate-500">Premi <strong>Inizia</strong> per cominciare! 🚀</div>
    </div>

    <template #timer>
      <div class="flex items-center gap-3">
        <span class="text-xl">⏱️</span>
        <TimeBar :progress="progress" variant="green" />
        <span class="w-10 text-right font-bold text-slate-600">{{ remaining }}s</span>
      </div>
    </template>

    <template #progress>
      <ProgressDots :statuses="progressArray" shape="dot" />
    </template>

    <template #controls>
      <GameControls
        :started="gameStarted"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      />
    </template>

    <template #results>
      <ResultsTable v-if="finished" title="Risultati" :columns="columns" :rows="resultRows" />
    </template>
  </GameLayout>
</template>
