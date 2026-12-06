<script setup lang="ts">
import { computed } from 'vue'
import type { QuizPlayerState } from '@/composables/useQuizDuel'

const props = defineProps<{
  players: QuizPlayerState<unknown>[]
  duel: boolean
}>()

const winnerText = computed(() => {
  if (!props.duel || props.players.length < 2) return ''
  const first = props.players[0]
  const second = props.players[1]
  if (first.score === second.score) return 'Pareggio! 🤝'
  const winner = first.score > second.score ? first : second
  return `🏆 Giocatore ${winner.id + 1} vince!`
})
</script>

<template>
  <div class="mt-6 rounded-4xl bg-white p-6 text-center shadow-fun ring-1 ring-brand-100">
    <h3 class="font-display text-2xl font-bold text-brand-700">
      {{ duel ? 'Sfida completata!' : 'Punteggio finale' }}
    </h3>

    <div class="mt-4 grid gap-3" :class="duel ? 'sm:grid-cols-2' : ''">
      <div
        v-for="player in players"
        :key="player.id"
        class="rounded-3xl bg-brand-50 p-4"
      >
        <p class="font-display text-lg font-bold text-brand-700">
          {{ duel ? `Giocatore ${player.id + 1}` : 'Il tuo punteggio' }}
        </p>
        <p class="mt-1 text-4xl font-bold text-slate-800">{{ player.score }}</p>
        <p class="text-sm text-slate-500">
          {{ player.correctCount }} risposte giuste su {{ player.answeredCount }}
        </p>
      </div>
    </div>

    <p v-if="winnerText" class="mt-4 text-xl font-bold text-fun-green">{{ winnerText }}</p>
    <p class="mt-2 text-xs text-slate-400">
      100 punti per risposta giusta + bonus in base al tempo rimanente.
    </p>
  </div>
</template>
