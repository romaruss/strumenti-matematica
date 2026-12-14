<script setup lang="ts">
import GameButton from '@/components/ui/GameButton.vue'
import type { AnswerFeedbackState } from '@/utils/gameScore'

withDefaults(
  defineProps<{
    feedback: AnswerFeedbackState | null
    playerLabel?: string
    fullscreen?: boolean
  }>(),
  { playerLabel: '', fullscreen: false },
)

defineEmits<{ (e: 'continue'): void }>()
</script>

<template>
  <Transition name="fade">
    <div
      v-if="feedback"
      class="flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      :class="fullscreen ? 'fixed inset-0 z-50' : 'absolute inset-0 z-30 rounded-4xl'"
    >
      <div class="w-full max-w-sm rounded-4xl bg-white p-6 text-center shadow-fun-lg">
        <p
          v-if="playerLabel"
          class="text-sm font-bold uppercase tracking-wide text-slate-400"
        >
          {{ playerLabel }}
        </p>
        <div class="animate-bounce text-7xl" aria-hidden="true">{{ feedback.illustration }}</div>
        <p
          class="mt-3 font-display text-3xl font-bold"
          :class="
            feedback.timeout ? 'text-fun-amber' : feedback.correct ? 'text-fun-green' : 'text-fun-red'
          "
        >
          {{ feedback.timeout ? 'Tempo scaduto!' : feedback.correct ? 'Giusto!' : 'Sbagliato!' }}
        </p>
        <p class="mt-2 text-lg text-slate-600">{{ feedback.message }}</p>
        <p
          v-if="feedback.correctAnswer"
          class="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-base font-semibold text-slate-600"
        >
          La risposta giusta era
          <span class="font-display text-2xl font-bold text-brand-700">
            {{ feedback.correctAnswer }}
          </span>
        </p>
        <GameButton class="mt-5" variant="primary" size="lg" @click="$emit('continue')">
          Continua ➜
        </GameButton>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
