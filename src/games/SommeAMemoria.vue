<script setup lang="ts">
import { computed, ref } from 'vue'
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
import type { Operation } from '@/utils/generateOperation'

interface Config {
  amici: boolean
  entroDieci: boolean
  uguali: boolean
  finoVenti: boolean
  enableSound: boolean
  gameTimer: number
}

const MAX_OPERATIONS = 10

const config = usePersistentState<Config>('somme-config', {
  amici: true,
  entroDieci: true,
  uguali: true,
  finoVenti: true,
  enableSound: false,
  gameTimer: 10,
})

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
const gameStarted = ref(false)
const finished = ref(false)
const operations = ref<Operation[]>([])
const progressArray = ref<string[]>([])
const pool = ref<Pair[]>([])

const sound = useSound()
const timer = useGameTimer({ onTimeout: handleTimeout })
const { remaining, progress } = timer

const columns = [
  { key: 'expression', label: 'Operazione' },
  { key: 'answer', label: 'Risultato' },
]

const current = computed<Operation | null>(
  () => operations.value[operations.value.length - 1] ?? null,
)

const resultRows = computed(() =>
  operations.value.map((op) => ({
    expression: op.expression,
    answer: op.correctAnswer,
  })),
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

  pool.value = buildPool()
  gameStarted.value = true
  finished.value = false
  operations.value = []
  progressArray.value = Array(MAX_OPERATIONS).fill('pending')
  nextOperation()
}

function nextOperation() {
  if (operations.value.length >= MAX_OPERATIONS || pool.value.length === 0) {
    endGame()
    return
  }
  const pair = pool.value.pop() as Pair
  operations.value.push({
    expression: `${pair[0]} + ${pair[1]}`,
    correctAnswer: pair[0] + pair[1],
  })
  progressArray.value[operations.value.length - 1] = 'active'
  if (config.value.enableSound) sound.play()
  timer.start(config.value.gameTimer)
}

function handleTimeout() {
  if (!gameStarted.value) return
  const index = operations.value.length - 1
  if (index >= 0 && progressArray.value[index] === 'active') {
    progressArray.value[index] = 'incomplete'
  }
  nextOperation()
}

function endGame() {
  timer.stop()
  gameStarted.value = false
  finished.value = true
}

function stopGame() {
  timer.stop()
  gameStarted.value = false
  progressArray.value = Array(MAX_OPERATIONS).fill('pending')
}

function restartGame() {
  finished.value = false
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
      <GameButton variant="secondary" :disabled="gameStarted" @click="toggleConfig">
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
        </div>
      </ConfigPanel>
    </template>

    <div class="flex min-h-[220px] flex-col items-center justify-center gap-4 text-center">
      <template v-if="gameStarted && current">
        <div class="animate-pop font-display text-5xl font-bold text-slate-800 sm:text-6xl">
          {{ current.expression }}
        </div>
      </template>
      <div v-else-if="finished" class="text-2xl font-bold text-brand-700">
        🎉 Bravissimo! Somme completate!
      </div>
      <div v-else class="text-lg text-slate-500">Premi <strong>Inizia</strong> per giocare! 🚀</div>
    </div>

    <template #timer>
      <div class="flex items-center gap-3">
        <span class="text-xl">⏱️</span>
        <TimeBar :progress="progress" variant="amber" />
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
