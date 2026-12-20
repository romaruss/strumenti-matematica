<script setup lang="ts">
import AnswerFeedback from '@/components/game/AnswerFeedback.vue';
import ProgressDots from '@/components/game/ProgressDots.vue';
import TimeBar from '@/components/game/TimeBar.vue';
import type { QuizPlayerState } from '@/composables/useQuizDuel';

withDefaults(
  defineProps<{
    player: QuizPlayerState<unknown>;
    label: string;
    duel: boolean;
    timerVariant?: 'green' | 'blue' | 'pink' | 'amber';
    shape?: 'dot' | 'square';
    showTimer?: boolean;
    showProgress?: boolean;
    fill?: boolean;
  }>(),
  { timerVariant: 'blue', shape: 'dot', showTimer: true, showProgress: true, fill: false },
);

defineEmits<{ (e: 'continue'): void }>();
</script>

<template>
  <section
    class="game-player-panel relative flex h-full flex-col rounded-4xl bg-white/80 p-5 shadow-fun ring-1 ring-brand-100 backdrop-blur sm:p-6"
    :class="fill ? 'min-h-0 flex-1' : 'min-h-[320px]'"
  >
    <header class="game-player-panel__header mb-3 flex items-center justify-between gap-3">
      <p class="font-display text-lg font-bold text-brand-700">{{ label }}</p>
      <p class="rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-700">
        {{ player.score }} pt
      </p>
    </header>

    <div
      class="game-player-panel__content flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-center"
    >
      <slot />
    </div>

    <div v-if="showTimer || showProgress" class="game-player-panel__footer mt-4 space-y-3">
      <div v-if="showTimer" class="flex items-center gap-3">
        <span class="text-xl">⏱️</span>
        <TimeBar :progress="player.progress" :variant="timerVariant" />
        <span class="w-10 text-right font-bold text-slate-600">{{ player.remaining }}s</span>
      </div>
      <ProgressDots v-if="showProgress" :statuses="player.progressArray" :shape="shape" />
    </div>

    <div v-if="player.finished" class="mt-3 rounded-2xl bg-brand-50 p-3 text-center">
      <p class="font-bold text-brand-700">Finito! {{ player.score }} punti</p>
      <p class="text-sm text-slate-500">
        {{ player.correctCount }} risposte giuste su {{ player.answeredCount }}
      </p>
    </div>

    <AnswerFeedback
      :feedback="player.feedback"
      :player-label="duel ? label : ''"
      :fullscreen="!duel"
      @continue="$emit('continue')"
    />
  </section>
</template>
