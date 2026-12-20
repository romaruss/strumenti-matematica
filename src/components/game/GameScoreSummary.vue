<script setup lang="ts">
import { computed } from 'vue'
import type { QuizPlayerState } from '@/composables/useQuizDuel'

const props = withDefaults(
  defineProps<{
    players: QuizPlayerState<unknown>[]
    duel: boolean
    compact?: boolean
  }>(),
  { compact: false },
)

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
  <div
    :class="
      compact
        ? 'rounded-2xl bg-white p-3 text-center shadow-fun ring-1 ring-brand-100'
        : 'mt-6 rounded-4xl bg-white p-6 text-center shadow-fun ring-1 ring-brand-100'
    "
  >
    <h3
      class="font-display font-bold text-brand-700"
      :class="compact ? 'text-lg' : 'text-2xl'"
    >
      {{ duel ? 'Sfida completata!' : 'Punteggio finale' }}
    </h3>

    <div
      :class="[
        compact ? 'mt-2 grid gap-2' : 'mt-4 grid gap-3',
        !compact && duel ? 'sm:grid-cols-2' : '',
      ]"
    >
      <div
        v-for="player in players"
        :key="player.id"
        :class="compact ? 'rounded-xl bg-brand-50 p-2.5' : 'rounded-3xl bg-brand-50 p-4'"
      >
        <p
          class="font-display font-bold text-brand-700"
          :class="compact ? 'text-sm' : 'text-lg'"
        >
          {{ duel ? `Giocatore ${player.id + 1}` : 'Il tuo punteggio' }}
        </p>
        <p
          class="font-bold text-slate-800"
          :class="compact ? 'text-2xl' : 'mt-1 text-4xl'"
        >
          {{ player.score }}
        </p>
        <p :class="compact ? 'text-xs text-slate-500' : 'text-sm text-slate-500'">
          {{ player.correctCount }} risposte giuste su {{ player.answeredCount }}
        </p>
      </div>
    </div>

    <p
      v-if="winnerText"
      class="font-bold text-fun-green"
      :class="compact ? 'mt-2 text-sm' : 'mt-4 text-xl'"
    >
      {{ winnerText }}
    </p>
    <p class="text-xs text-slate-400" :class="compact ? 'mt-2 leading-snug' : 'mt-2'">
      100 punti per risposta giusta + bonus in base al tempo rimanente.
    </p>
  </div>
</template>
