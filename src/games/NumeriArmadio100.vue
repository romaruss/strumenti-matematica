<script setup lang="ts">
import { ref, watch } from 'vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameControls from '@/components/game/GameControls.vue'
import GameResultsOverlay from '@/components/game/GameResultsOverlay.vue'
import TimeBar from '@/components/game/TimeBar.vue'
import ProgressDots from '@/components/game/ProgressDots.vue'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'
import GameButton from '@/components/ui/GameButton.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { useGameFocus } from '@/composables/useGameFocus'
import { useGameTimer } from '@/composables/useGameTimer'
import { useSound } from '@/composables/useSound'
import { usePersistentState } from '@/composables/usePersistentState'

interface Config {
  dotCount: number
  enableSound: boolean
  gameTimer: number
}

const config = usePersistentState<Config>('armadio-config', {
  dotCount: 5,
  enableSound: false,
  gameTimer: 3,
})

const showConfig = ref(false)
const showResults = ref(false)
const gameStarted = ref(false)
const finished = ref(false)
const resultShown = ref(false)
const used = ref<boolean[]>(Array(100).fill(false))
const highlight = ref(-1)
const extractedDots = ref<number[]>([])
const progressArray = ref<string[]>([])
const { setFocused } = useGameFocus()

const sound = useSound()
const timer = useGameTimer({ onTimeout: gameCycle })
const { remaining, progress } = timer

watch(finished, (value) => {
  showResults.value = value
})

watch(
  [gameStarted, showResults],
  ([playing, results]) => {
    setFocused(playing || results)
  },
  { immediate: true },
)

function isRed(index: number): boolean {
  return highlight.value === index || (resultShown.value && used.value[index])
}

function startGame() {
  gameStarted.value = true
  finished.value = false
  resultShown.value = false
  used.value = Array(100).fill(false)
  highlight.value = -1
  extractedDots.value = []
  progressArray.value = Array(config.value.dotCount).fill('pending')
  gameCycle()
}

function gameCycle() {
  if (extractedDots.value.length >= config.value.dotCount) {
    endGame()
    return
  }

  const available: number[] = []
  for (let i = 0; i < 100; i++) {
    if (!used.value[i]) available.push(i)
  }
  if (available.length === 0) {
    endGame()
    return
  }

  const index = available[Math.floor(Math.random() * available.length)]
  used.value[index] = true
  highlight.value = index
  extractedDots.value.push(index)
  progressArray.value[extractedDots.value.length - 1] = 'active'

  if (config.value.enableSound) sound.play()
  timer.start(config.value.gameTimer)
}

function endGame() {
  timer.stop()
  gameStarted.value = false
  finished.value = true
  highlight.value = -1
}

function stopGame() {
  timer.stop()
  gameStarted.value = false
  highlight.value = -1
}

function revealResults() {
  resultShown.value = true
}

function restartGame() {
  finished.value = false
  resultShown.value = false
  startGame()
}

function toggleConfig() {
  showConfig.value = !showConfig.value
}
</script>

<template>
  <GameLayout
    title="Armadio del 100"
    emoji="🎯"
    subtitle="Estrai i numeri nascosti nella griglia del 100"
  >
    <template #actions>
      <GameButton variant="secondary" :disabled="gameStarted" @click="toggleConfig">
        ⚙️ Configurazione
      </GameButton>
    </template>

    <template #config>
      <ConfigPanel :open="showConfig" title="Configurazione" max-width="max-w-xl" @close="toggleConfig">
        <div class="space-y-4">
          <div>
            <label class="mb-1 block font-semibold text-slate-700">Quanti pallini estrarre</label>
            <select v-model.number="config.dotCount" class="fun-input">
              <option :value="5">5</option>
              <option :value="10">10</option>
              <option :value="15">15</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block font-semibold text-slate-700">
              Tempo tra le estrazioni: {{ config.gameTimer }}s
            </label>
            <input
              v-model.number="config.gameTimer"
              type="range"
              min="1"
              max="10"
              class="w-full accent-brand-600"
            />
          </div>
          <SoundToggle v-model="config.enableSound" />
        </div>
      </ConfigPanel>
    </template>

    <div class="mx-auto my-auto grid max-w-2xl grid-cols-10 gap-1 sm:gap-1.5">
      <div
        v-for="(_, index) in 100"
        :key="index"
        class="flex aspect-square items-center justify-center rounded-full text-[0.55rem] font-bold transition-all duration-200 sm:text-xs"
        :class="
          isRed(index)
            ? 'scale-105 bg-fun-red text-white shadow'
            : 'bg-fun-green/80 text-white/60'
        "
      >
        <span v-if="resultShown && used[index]">{{ index + 1 }}</span>
      </div>
    </div>

    <template #timer>
      <div class="flex items-center gap-3">
        <span class="text-xl">⏱️</span>
        <TimeBar :progress="progress" variant="blue" />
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
        <div class="text-center">
          <p class="text-xl font-bold text-brand-700">🎉 Estrazione completata!</p>
          <GameButton v-if="!resultShown" variant="warning" class="mt-4" @click="revealResults">
            👀 Mostra i numeri
          </GameButton>
          <p v-if="resultShown" class="mt-4 text-lg font-semibold text-slate-600">
            Numeri estratti: {{ extractedDots.map((n) => n + 1).join(', ') }}
          </p>
        </div>
      </GameResultsOverlay>
    </template>
  </GameLayout>
</template>
