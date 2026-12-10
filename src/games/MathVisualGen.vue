<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import GameButton from '@/components/ui/GameButton.vue'
import VisualProblemCard from '@/components/game/VisualProblemCard.vue'
import { usePersistentState } from '@/composables/usePersistentState'
import {
  VISUAL_THEMES,
  VISUAL_THEME_OPTIONS,
  type VisualTheme,
} from '@/config/visualIcons'
import {
  ARCHETYPE_FILTER_OPTIONS,
  availableFilters,
  generateVisualProblem,
  generateVisualProblems,
  normalizeFilter,
  randomVisualSeed,
  type ArchetypeFilter,
  type VisualProblem,
} from '@/utils/generateVisualProblem'
import '@/assets/schede.css'

interface VisualConfig {
  grade: number
  filter: ArchetypeFilter
  theme: VisualTheme | 'mixed'
  count: number
  showSolutions: boolean
}

const config = usePersistentState<VisualConfig>('math-visual-gen-config', {
  grade: 3,
  filter: 'mixed',
  theme: 'mixed',
  count: 6,
  showSolutions: false,
})

const seed = ref(randomVisualSeed())
const problems = ref<VisualProblem[]>([])
const currentIndex = ref(0)

const currentProblem = computed(() => problems.value[currentIndex.value] ?? null)
const canGoPrev = computed(() => currentIndex.value > 0)
const canGoNext = computed(() => currentIndex.value < problems.value.length - 1)

const filterOptions = computed(() => {
  const available = availableFilters(config.value.grade)
  return ARCHETYPE_FILTER_OPTIONS.filter((option) => available.includes(option.value))
})

const themeLabel = computed(() => {
  if (config.value.theme === 'mixed') return 'Temi misti'
  return VISUAL_THEMES[config.value.theme].label
})

const filterLabel = computed(
  () =>
    ARCHETYPE_FILTER_OPTIONS.find((option) => option.value === config.value.filter)?.label ??
    'Misto',
)

function clampCount(value: number): number {
  return Math.max(1, Math.min(18, Math.round(value)))
}

function normalizeConfig() {
  config.value.grade = Math.max(1, Math.min(5, Math.round(config.value.grade)))
  config.value.filter = normalizeFilter(config.value.filter, config.value.grade)
  config.value.count = clampCount(config.value.count)
  config.value.showSolutions = config.value.showSolutions === true
  if (
    config.value.theme !== 'mixed' &&
    !Object.prototype.hasOwnProperty.call(VISUAL_THEMES, config.value.theme)
  ) {
    config.value.theme = 'mixed'
  }
}

function refreshProblems() {
  problems.value = generateVisualProblems({
    grade: config.value.grade,
    archetype: config.value.filter,
    theme: config.value.theme,
    count: config.value.count,
    seed: seed.value,
  })
  currentIndex.value = 0
}

function regenerateAll() {
  seed.value = randomVisualSeed()
  refreshProblems()
}

function regenerateCurrent() {
  if (!currentProblem.value) return
  const replacement = generateVisualProblem({
    grade: config.value.grade,
    archetype: config.value.filter,
    theme: config.value.theme,
    seed: randomVisualSeed(),
    index: currentIndex.value,
  })
  const next = [...problems.value]
  next[currentIndex.value] = replacement
  problems.value = next
}

function toggleSolutions() {
  config.value.showSolutions = !config.value.showSolutions
}

function goPrev() {
  if (canGoPrev.value) currentIndex.value -= 1
}

function goNext() {
  if (canGoNext.value) currentIndex.value += 1
}

function printCurrent() {
  window.print()
}

watch(
  () => [config.value.grade, config.value.filter, config.value.theme, config.value.count],
  () => {
    normalizeConfig()
    regenerateAll()
  },
  { immediate: true },
)

onMounted(() => {
  document.body.classList.add('printing-sheet')
})

onBeforeUnmount(() => {
  document.body.classList.remove('printing-sheet')
})
</script>

<template>
  <section class="page-wrap sheet-editor">
    <header class="no-print mb-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="animate-float text-5xl" aria-hidden="true">🧮</span>
          <div>
            <p class="text-xs font-bold uppercase tracking-wide text-brand-500">
              Generatore di problemi
            </p>
            <h1 class="text-3xl font-bold text-brand-700 sm:text-4xl">MathVisualGen</h1>
            <p class="text-slate-500">Un problema illustrato alla volta, come sul libro.</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <RouterLink to="/">
            <GameButton variant="ghost">← Giochi</GameButton>
          </RouterLink>
          <GameButton variant="secondary" @click="regenerateAll">🎲 Nuova serie</GameButton>
          <GameButton
            :variant="config.showSolutions ? 'warning' : 'secondary'"
            @click="toggleSolutions"
          >
            💡 {{ config.showSolutions ? 'Nascondi soluzione' : 'Soluzione' }}
          </GameButton>
          <GameButton variant="primary" @click="printCurrent">🖨 Stampa problema</GameButton>
        </div>
      </div>

      <div
        class="grid gap-4 rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label>
          <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
            Classe
          </span>
          <select v-model.number="config.grade" class="fun-input">
            <option v-for="grade in [1, 2, 3, 4, 5]" :key="grade" :value="grade">
              {{ grade }}ª classe
            </option>
          </select>
        </label>

        <label>
          <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
            Tipo di problema
          </span>
          <select v-model="config.filter" class="fun-input">
            <option v-for="option in filterOptions" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </label>

        <label>
          <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
            Tema illustrato
          </span>
          <select v-model="config.theme" class="fun-input">
            <option value="mixed">Temi misti</option>
            <option v-for="option in VISUAL_THEME_OPTIONS" :key="option.value" :value="option.value">
              {{ option.label }}
            </option>
          </select>
        </label>

        <label>
          <span class="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-400">
            <span>Problemi in sequenza</span>
            <span class="text-brand-600">{{ config.count }}</span>
          </span>
          <input
            v-model.number="config.count"
            type="range"
            min="1"
            max="18"
            class="mt-3 w-full accent-brand-600"
          />
        </label>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
        <p>
          Problema {{ currentIndex + 1 }} di {{ problems.length }} · {{ config.grade }}ª classe ·
          {{ filterLabel }} · {{ themeLabel }}
        </p>
        <div class="flex items-center gap-2">
          <GameButton
            variant="secondary"
            size="sm"
            :disabled="!canGoPrev"
            @click="goPrev"
          >
            ← Precedente
          </GameButton>
          <GameButton
            variant="secondary"
            size="sm"
            :disabled="!canGoNext"
            @click="goNext"
          >
            Successiva →
          </GameButton>
        </div>
      </div>
    </header>

    <div v-if="currentProblem" class="visual-focus-wrap">
      <div class="visual-focus-sheet">
        <VisualProblemCard
          :problem="currentProblem"
          :number="currentIndex + 1"
          :solution="config.showSolutions"
          interactive
          focus
          @regenerate="regenerateCurrent"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.visual-focus-wrap {
  display: flex;
  justify-content: center;
  min-width: 0;
}

.visual-focus-sheet {
  width: min(100%, 920px);
  height: clamp(560px, 72vh, 780px);
  overflow: hidden;
  background: #fffdf9;
  border: 1px solid #e7e5e4;
  box-shadow: 0 18px 50px rgba(28, 25, 23, 0.18);
}

@media (max-width: 640px) {
  .visual-focus-sheet {
    height: 74vh;
    min-height: 520px;
  }
}

@media print {
  .visual-focus-wrap {
    display: block;
    width: 210mm;
    height: 297mm;
    margin: 0;
  }

  .visual-focus-sheet {
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    background: #fffdf9;
    border: 0;
    box-shadow: none;
  }
}
</style>
