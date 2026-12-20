<script setup lang="ts">
import { computed } from 'vue';
import { formatClock } from '@/utils/timeFormat';

const props = defineProps<{
  remainingMs: number;
  durationMs: number;
  running: boolean;
  finished: boolean;
}>();

const SIZE = 300;
const STROKE = 22;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const progress = computed(() =>
  props.durationMs > 0 ? Math.min(1, Math.max(0, props.remainingMs / props.durationMs)) : 0,
);
const dashOffset = computed(() => CIRCUMFERENCE * (1 - progress.value));
const clock = computed(() => formatClock(props.remainingMs));
const urgent = computed(() => props.remainingMs > 0 && props.remainingMs <= 10_000);
</script>

<template>
  <div class="relative flex min-h-[17rem] flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 via-brand-600 to-fun-purple p-4 text-white shadow-fun-lg sm:p-6 lg:h-full lg:min-h-0">
    <div class="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-fun-pink/30 blur-3xl" aria-hidden="true" />
    <div class="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-fun-teal/25 blur-3xl" aria-hidden="true" />
    <span class="absolute left-6 top-6 animate-float text-2xl" aria-hidden="true">✨</span>
    <span class="absolute right-8 top-10 animate-float text-xl [animation-delay:250ms]" aria-hidden="true">⭐</span>
    <span class="absolute bottom-10 left-10 animate-float text-xl [animation-delay:500ms]" aria-hidden="true">💫</span>

    <div class="relative">
      <div
        class="absolute inset-2 rounded-full bg-white/10 blur-md"
        :class="{ 'animate-pulse': running }"
        aria-hidden="true"
      />
      <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="relative h-[clamp(9rem,34vh,20rem)] w-[clamp(9rem,34vh,20rem)] drop-shadow-xl">
        <defs>
          <linearGradient id="timer-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbbf24" />
            <stop offset="50%" stop-color="#f472b6" />
            <stop offset="100%" stop-color="#2dd4bf" />
          </linearGradient>
        </defs>
        <circle
          :cx="SIZE / 2"
          :cy="SIZE / 2"
          :r="RADIUS"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          :stroke-width="STROKE"
        />
        <circle
          :cx="SIZE / 2"
          :cy="SIZE / 2"
          :r="RADIUS"
          fill="none"
          stroke="url(#timer-ring-gradient)"
          :stroke-width="STROKE"
          stroke-linecap="round"
          :stroke-dasharray="CIRCUMFERENCE"
          :stroke-dashoffset="dashOffset"
          :transform="`rotate(-90 ${SIZE / 2} ${SIZE / 2})`"
          class="transition-[stroke-dashoffset] duration-150 ease-linear"
        />
      </svg>

      <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span class="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">
          Tempo rimasto
        </span>
        <span
          class="mt-1 font-display text-6xl font-black tabular-nums drop-shadow-lg sm:text-7xl"
          :class="{ 'animate-pulse text-fun-amber': urgent }"
        >
          {{ clock }}
        </span>
        <span class="mt-1 text-xs font-bold text-white/60">
          {{ finished ? 'Tempo scaduto!' : running ? 'Timer in corso' : 'Pronto a partire' }}
        </span>
      </div>
    </div>

    <div
      v-if="finished"
      class="pointer-events-none absolute inset-0 flex items-end justify-center gap-2 pb-6 text-3xl"
      aria-hidden="true"
    >
      <span class="animate-bounce">🎉</span>
      <span class="animate-bounce [animation-delay:120ms]">⏰</span>
      <span class="animate-bounce [animation-delay:240ms]">🎊</span>
    </div>
  </div>
</template>
