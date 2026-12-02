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
  tables: number[]
  enableSound: boolean
  gameTimer: number
}

const MAX_OPERATIONS = 10
const tableOptions = [2, 3, 4, 5, 6, 7, 8, 9]

const config = usePersistentState<Config>('tabelline-config', {
  tables: [...tableOptions],
  enableSound: false,
  gameTimer: 10,
})

const showConfig = ref(false)
const gameStarted = ref(false)
const finished = ref(false)
const operations = ref<Operation[]>([])
const progressArray = ref<string[]>([])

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

function toggleConfig() {
  showConfig.value = !showConfig.value
}

function startGame() {
  if (config.value.tables.length === 0) {
    showConfig.value = true
    return
  }
  gameStarted.value = true
  finished.value = false
  operations.value = []
  progressArray.value = Array(MAX_OPERATIONS).fill('pending')
  nextOperation()
}

function nextOperation() {
  if (operations.value.length >= MAX_OPERATIONS) {
    endGame()
    return
  }
  const table =
    config.value.tables[Math.floor(Math.random() * config.value.tables.length)]
  const multiplier = operations.value.length + 1
  operations.value.push({
    expression: `${table} × ${multiplier}`,
    correctAnswer: table * multiplier,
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
  <GameLayout title="Tabelline" emoji="✖️" subtitle="Allena le tabelline dal 2 al 9">
    <template #actions>
      <GameButton variant="secondary" :disabled="gameStarted" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel :open="showConfig" title="Configurazione" max-width="max-w-xl" @close="toggleConfig">
        <div class="space-y-4">
          <div>
            <p class="mb-2 font-semibold text-slate-700">Tabelline da allenare</p>
            <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label
                v-for="table in tableOptions"
                :key="table"
                class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2"
              >
                <input v-model="config.tables" type="checkbox" class="fun-check" :value="table" />
                <span class="font-semibold text-slate-700">del {{ table }}</span>
              </label>
            </div>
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
        🎉 Bravissimo! Tabelline completate!
      </div>
      <div v-else class="text-lg text-slate-500">Premi <strong>Inizia</strong> per allenarti! 🚀</div>
    </div>

    <template #timer>
      <div class="flex items-center gap-3">
        <span class="text-xl">⏱️</span>
        <TimeBar :progress="progress" variant="pink" />
        <span class="w-10 text-right font-bold text-slate-600">{{ remaining }}s</span>
      </div>
    </template>

    <template #progress>
      <ProgressDots :statuses="progressArray" shape="square" />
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
