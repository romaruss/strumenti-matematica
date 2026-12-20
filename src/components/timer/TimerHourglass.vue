<script setup lang="ts">
import { computed } from 'vue';
import { formatClock } from '@/utils/timeFormat';

const props = defineProps<{
  remainingMs: number;
  durationMs: number;
  running: boolean;
  finished: boolean;
}>();

const progress = computed(() =>
  props.durationMs > 0 ? Math.min(1, Math.max(0, props.remainingMs / props.durationMs)) : 0,
);
const topPercent = computed(() => progress.value * 100);
const bottomPercent = computed(() => (1 - progress.value) * 100);
const clock = computed(() => formatClock(props.remainingMs));
const urgent = computed(() => props.remainingMs > 0 && props.remainingMs <= 10_000);
</script>

<template>
  <div class="relative flex min-h-[19rem] flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-fun-amber via-fun-orange to-fun-pink p-4 text-white shadow-fun-lg sm:p-6 lg:h-full lg:min-h-0">
    <div class="absolute -left-16 top-10 h-56 w-56 rounded-full bg-white/20 blur-3xl" aria-hidden="true" />
    <div class="absolute -bottom-16 right-0 h-64 w-64 rounded-full bg-fun-purple/25 blur-3xl" aria-hidden="true" />
    <span class="absolute left-7 top-7 animate-float text-2xl" aria-hidden="true">🌞</span>
    <span class="absolute right-8 top-12 animate-float text-xl [animation-delay:260ms]" aria-hidden="true">✨</span>
    <span class="absolute bottom-12 left-10 animate-float text-xl [animation-delay:520ms]" aria-hidden="true">⭐</span>

    <div class="relative flex flex-col items-center">
      <div class="mb-2 h-2 w-48 rounded-full bg-gradient-to-r from-amber-700 via-yellow-500 to-amber-700 shadow-md" />
      <div class="flex flex-col items-center">
        <div class="hourglass-glass hourglass-top">
          <div class="hourglass-sand hourglass-sand-top" :style="{ height: `${topPercent}%` }" />
        </div>
        <div class="relative h-6 w-8">
          <div class="absolute inset-x-1 inset-y-0 rounded-full bg-white/20" />
          <div
            v-if="running && !finished"
            class="hourglass-stream"
            aria-hidden="true"
          />
        </div>
        <div class="hourglass-glass hourglass-bottom">
          <div class="hourglass-sand hourglass-sand-bottom" :style="{ height: `${bottomPercent}%` }" />
        </div>
      </div>
      <div class="mt-2 h-2 w-48 rounded-full bg-gradient-to-r from-amber-700 via-yellow-500 to-amber-700 shadow-md" />

      <div class="mt-5 flex flex-col items-center rounded-3xl bg-white/15 px-6 py-2 backdrop-blur">
        <span class="text-[10px] font-black uppercase tracking-[0.28em] text-white/70">
          Tempo rimasto
        </span>
        <span
          class="font-display text-[clamp(2rem,6.5vh,3.75rem)] font-black leading-none tabular-nums drop-shadow"
          :class="{ 'animate-pulse text-white': urgent }"
        >
          {{ clock }}
        </span>
        <span class="text-[11px] font-bold text-white/70">
          {{ finished ? 'La sabbia è finita!' : running ? 'La sabbia scorre…' : 'Pronta a scorrere' }}
        </span>
      </div>
    </div>

    <div
      v-if="finished"
      class="pointer-events-none absolute inset-0 flex items-end justify-center gap-2 pb-5 text-3xl"
      aria-hidden="true"
    >
      <span class="animate-bounce">🎉</span>
      <span class="animate-bounce [animation-delay:120ms]">⏳</span>
      <span class="animate-bounce [animation-delay:240ms]">🎊</span>
    </div>
  </div>
</template>

<style scoped>
.hourglass-glass {
  position: relative;
  width: clamp(9rem, 21vh, 14rem);
  height: clamp(5.14rem, 12vh, 8rem);
  overflow: hidden;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.15));
  box-shadow:
    inset 0 0 20px rgba(255, 255, 255, 0.5),
    0 8px 18px rgba(120, 53, 15, 0.18);
}

.hourglass-top {
  clip-path: polygon(5% 0, 95% 0, 56% 100%, 44% 100%);
  border-radius: 1.5rem 1.5rem 0.4rem 0.4rem;
}

.hourglass-bottom {
  clip-path: polygon(44% 0, 56% 0, 95% 100%, 5% 100%);
  border-radius: 0.4rem 0.4rem 1.5rem 1.5rem;
}

.hourglass-sand {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  background: linear-gradient(180deg, #fde68a 0%, #fbbf24 45%, #f59e0b 100%);
  box-shadow: inset 0 4px 10px rgba(255, 255, 255, 0.45);
  transition: height 0.16s linear;
}

.hourglass-sand::before {
  content: '';
  position: absolute;
  inset-inline: -10%;
  top: -0.35rem;
  height: 0.7rem;
  border-radius: 999px;
  background: #fde68a;
  opacity: 0.95;
}

.hourglass-sand-bottom::before {
  background: #fbbf24;
}

.hourglass-stream {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 4px;
  transform: translateX(-50%);
  border-radius: 999px;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  box-shadow: 0 0 8px rgba(251, 191, 36, 0.9);
  animation: sand-stream 0.55s linear infinite;
}

@keyframes sand-stream {
  0% {
    opacity: 0.35;
    transform: translateX(-50%) scaleY(0.6);
  }
  50% {
    opacity: 1;
    transform: translateX(-50%) scaleY(1);
  }
  100% {
    opacity: 0.35;
    transform: translateX(-50%) scaleY(0.6);
  }
}
</style>
