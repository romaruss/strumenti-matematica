<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import GameControls from '@/components/game/GameControls.vue'
import GameLayout from '@/components/game/GameLayout.vue'
import GameButton from '@/components/ui/GameButton.vue'
import type { CatalogGameMeta } from '@/config/catalogGames'
import type { CatalogQuestion, CatalogQuizContent } from '@/config/catalogContent'
import { useGameFocus } from '@/composables/useGameFocus'
import { useTournamentResultReporter } from '@/composables/useTournamentResultReporter'
import { shuffleWithSeed } from '@/lib/shuffle'

const props = defineProps<{
  game: CatalogGameMeta
  content: CatalogQuizContent
}>()

interface AnswerRecord {
  question: CatalogQuestion
  selected: string
}

const { setFocused } = useGameFocus()
const tournamentReporter = useTournamentResultReporter()

const started = ref(false)
const finished = ref(false)
const index = ref(0)
const selected = ref<string | null>(null)
const answers = ref<AnswerRecord[]>([])
const orderedQuestions = ref<CatalogQuestion[]>([])

const total = computed(() => props.content.questions.length)
const current = computed(() => orderedQuestions.value[index.value] ?? null)
const score = computed(() => {
  return answers.value.filter((answer) => answer.selected === answer.question.answer).length
})
const percentage = computed(() =>
  total.value === 0 ? 0 : Math.round((score.value / total.value) * 100),
)
const progress = computed(() => {
  if (total.value === 0) return 0
  return Math.round(((index.value + (selected.value ? 1 : 0)) / total.value) * 100)
})
const visual = computed(() => current.value?.visual ?? null)

watch(started, (playing) => setFocused(playing), { immediate: true })

watch(finished, (value) => {
  if (value && tournamentReporter.active.value) {
    tournamentReporter.reportTurn(score.value)
  }
})

function randomSeed() {
  return Math.floor(Math.random() * 2 ** 32)
}

function prepareQuestions(questions: CatalogQuestion[]): CatalogQuestion[] {
  return shuffleWithSeed(questions, randomSeed()).map((question) => ({
    ...question,
    choices: shuffleWithSeed([...question.choices], randomSeed()),
  }))
}

function startGame() {
  orderedQuestions.value = prepareQuestions(props.content.questions)
  started.value = true
  finished.value = false
  index.value = 0
  selected.value = null
  answers.value = []
}

function stopGame() {
  started.value = false
  finished.value = false
  index.value = 0
  selected.value = null
  answers.value = []
  orderedQuestions.value = []
}

function selectChoice(choice: string) {
  if (!started.value || selected.value || !current.value) return
  selected.value = choice
  answers.value.push({ question: current.value, selected: choice })
}

function choiceVariant(choice: string) {
  if (!selected.value) return 'secondary' as const
  if (choice === current.value?.answer) return 'success' as const
  if (choice === selected.value) return 'danger' as const
  return 'secondary' as const
}

function nextQuestion() {
  if (!selected.value) return
  if (index.value >= total.value - 1) {
    started.value = false
    finished.value = true
    return
  }
  index.value += 1
  selected.value = null
}

function restartGame() {
  startGame()
}

function clockHand(degrees: number, length: number) {
  const radians = ((degrees - 90) * Math.PI) / 180
  return {
    x2: 50 + Math.cos(radians) * length,
    y2: 50 + Math.sin(radians) * length,
  }
}

function hourAngle(hour: number, minute: number) {
  return (hour % 12) * 30 + minute * 0.5
}

function minuteAngle(minute: number) {
  return minute * 6
}
</script>

<template>
  <GameLayout :title="game.title" :emoji="game.emoji" :subtitle="game.description">
    <template #actions>
      <span class="rounded-2xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
        {{ total }} domande
      </span>
    </template>

    <div
      v-if="!started && !finished"
      class="flex h-full min-h-[18rem] flex-col items-center justify-center gap-4 text-center"
    >
      <span class="text-6xl" aria-hidden="true">{{ game.emoji }}</span>
      <div>
        <p class="font-display text-2xl font-bold text-brand-700">Pronto per la sfida?</p>
        <p class="mt-1 text-slate-500">Rispondi a {{ total }} domande e scopri il tuo punteggio.</p>
      </div>
      <div class="flex flex-wrap justify-center gap-2 text-sm text-slate-500">
        <span class="rounded-full bg-brand-50 px-3 py-1">✅ Una risposta alla volta</span>
        <span class="rounded-full bg-brand-50 px-3 py-1">💡 Feedback immediato</span>
      </div>
    </div>

    <div v-else-if="finished" class="space-y-5">
      <div class="rounded-3xl bg-gradient-to-br from-brand-50 to-fun-amber/20 p-5 text-center">
        <p class="text-sm font-semibold uppercase tracking-wide text-brand-700">Risultato</p>
        <p class="font-display text-5xl font-bold text-brand-700">{{ score }} / {{ total }}</p>
        <p class="mt-1 text-slate-600">
          {{ percentage }}% di risposte corrette
          <span v-if="percentage === 100">· Perfetto! 🎉</span>
          <span v-else-if="percentage >= 70">· Ottimo lavoro! 👏</span>
          <span v-else>· Continua ad allenarti! 💪</span>
        </p>
      </div>
      <div class="space-y-2">
        <div
          v-for="(answer, answerIndex) in answers"
          :key="answerIndex"
          class="rounded-2xl border-2 p-3"
          :class="
            answer.selected === answer.question.answer
              ? 'border-fun-green/40 bg-fun-green/5'
              : 'border-fun-red/30 bg-fun-red/5'
          "
        >
          <p class="font-semibold text-slate-700">
            {{ answerIndex + 1 }}. {{ answer.question.prompt }}
          </p>
          <p class="mt-1 text-sm text-slate-500">
            La tua risposta: <strong>{{ answer.selected }}</strong>
          </p>
          <p
            v-if="answer.selected !== answer.question.answer"
            class="text-sm font-semibold text-fun-green"
          >
            Risposta corretta: {{ answer.question.answer }}
          </p>
        </div>
      </div>
    </div>

    <div v-else-if="current" class="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div>
        <div class="mb-2 flex items-center justify-between text-sm font-semibold text-slate-500">
          <span>Domanda {{ index + 1 }} di {{ total }}</span>
          <span>{{ progress }}%</span>
        </div>
        <div class="h-3 overflow-hidden rounded-full bg-brand-100">
          <div
            class="h-full rounded-full bg-gradient-to-r from-brand-500 to-fun-pink transition-all duration-300"
            :style="{ width: `${progress}%` }"
          />
        </div>
      </div>

      <div v-if="visual?.type === 'clock'" class="mx-auto w-48 rounded-3xl bg-white p-4 shadow-fun">
        <svg viewBox="0 0 100 100" class="w-full" aria-label="Orologio">
          <circle cx="50" cy="50" r="46" fill="#fffdf8" stroke="#e2e8f0" stroke-width="3" />
          <circle
            v-for="tick in 12"
            :key="tick"
            cx="50"
            cy="8"
            r="1.8"
            fill="#94a3b8"
            :transform="`rotate(${tick * 30} 50 50)`"
          />
          <line
            :x1="50"
            :y1="50"
            :x2="clockHand(hourAngle(visual.hour, visual.minute), 25).x2"
            :y2="clockHand(hourAngle(visual.hour, visual.minute), 25).y2"
            stroke="#1e293b"
            stroke-width="5"
            stroke-linecap="round"
          />
          <line
            :x1="50"
            :y1="50"
            :x2="clockHand(minuteAngle(visual.minute), 34).x2"
            :y2="clockHand(minuteAngle(visual.minute), 34).y2"
            stroke="#0ea5e9"
            stroke-width="3.5"
            stroke-linecap="round"
          />
          <circle cx="50" cy="50" r="4" fill="#1e293b" />
        </svg>
      </div>

      <div v-else-if="visual?.type === 'grid'" class="mx-auto grid max-w-xs grid-cols-3 gap-2">
        <span
          v-for="(cell, cellIndex) in visual.cells"
          :key="cellIndex"
          class="flex aspect-square items-center justify-center rounded-2xl bg-brand-50 text-3xl shadow-sm sm:text-4xl"
          :class="cell === '?' ? 'animate-pulse bg-fun-amber/20 ring-2 ring-fun-amber/40' : ''"
          :aria-label="`Tassello ${cellIndex + 1}: ${cell}`"
        >
          {{ cell }}
        </span>
      </div>

      <p class="text-center font-display text-xl font-bold text-slate-800 sm:text-2xl">
        {{ current.prompt }}
      </p>

      <div class="grid gap-2 sm:grid-cols-2">
        <GameButton
          v-for="choice in current.choices"
          :key="choice"
          :variant="choiceVariant(choice)"
          size="lg"
          block
          :disabled="!!selected"
          @click="selectChoice(choice)"
        >
          {{ choice }}
        </GameButton>
      </div>

      <div
        v-if="selected"
        class="rounded-2xl p-3 text-center font-semibold"
        :class="
          selected === current.answer
            ? 'bg-fun-green/10 text-fun-green'
            : 'bg-fun-red/10 text-fun-red'
        "
      >
        <p v-if="selected === current.answer">✅ Risposta corretta!</p>
        <p v-else>❌ La risposta corretta è: {{ current.answer }}</p>
      </div>
    </div>

    <template #controls>
      <GameControls
        :started="started"
        :finished="finished"
        @start="startGame"
        @stop="stopGame"
        @restart="restartGame"
      >
        <GameButton v-if="started && selected" variant="primary" size="lg" @click="nextQuestion">
          {{ index + 1 >= total ? '🎉 Vedi risultato' : '➡️ Avanti' }}
        </GameButton>
      </GameControls>
    </template>
  </GameLayout>
</template>
