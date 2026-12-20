<script setup lang="ts">
import { computed } from 'vue';
import { formatClock } from '@/utils/timeFormat';

const props = defineProps<{
  remainingMs: number;
  durationMs: number;
  running: boolean;
  finished: boolean;
}>();

const remaining = computed(() =>
  props.durationMs > 0 ? Math.min(1, Math.max(0, props.remainingMs / props.durationMs)) : 0,
);
const elapsed = computed(() => 1 - remaining.value);
const clock = computed(() => formatClock(props.remainingMs));
const urgent = computed(() => props.remainingMs > 0 && props.remainingMs <= 10_000);
const rocketLeft = computed(() => `calc(${elapsed.value * 100}% - 2.25rem)`);
</script>

<template>
  <div class="relative flex min-h-[18rem] flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-brand-900 to-brand-700 p-4 text-white shadow-fun-lg sm:p-6 lg:h-full lg:min-h-0">
    <div class="pointer-events-none absolute inset-0 opacity-80" aria-hidden="true">
      <span class="absolute left-[8%] top-[12%] h-1 w-1 animate-pulse rounded-full bg-white" />
      <span class="absolute left-[22%] top-[30%] h-1.5 w-1.5 animate-pulse rounded-full bg-fun-amber [animation-delay:200ms]" />
      <span class="absolute left-[38%] top-[16%] h-1 w-1 animate-pulse rounded-full bg-white [animation-delay:400ms]" />
      <span class="absolute left-[54%] top-[38%] h-1.5 w-1.5 animate-pulse rounded-full bg-fun-teal [animation-delay:600ms]" />
      <span class="absolute left-[70%] top-[20%] h-1 w-1 animate-pulse rounded-full bg-white [animation-delay:800ms]" />
      <span class="absolute left-[86%] top-[42%] h-1.5 w-1.5 animate-pulse rounded-full bg-fun-pink [animation-delay:1000ms]" />
      <span class="absolute left-[14%] top-[62%] h-1 w-1 animate-pulse rounded-full bg-white [animation-delay:300ms]" />
      <span class="absolute left-[64%] top-[70%] h-1 w-1 animate-pulse rounded-full bg-white [animation-delay:700ms]" />
      <span class="rocket-moon" />
    </div>

    <div class="relative flex items-center justify-between gap-3">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.28em] text-white/50">
          Missione tempo
        </p>
        <p class="font-display text-lg font-bold text-white/90">
          {{ finished ? 'Traguardo raggiunto!' : running ? 'Il razzo sta decollando…' : 'Pronto al decollo' }}
        </p>
      </div>
      <div class="rounded-2xl bg-white/10 px-4 py-2 text-right backdrop-blur">
        <p class="text-[9px] font-black uppercase tracking-[0.22em] text-white/50">Rimasto</p>
        <p
          class="font-display text-4xl font-black tabular-nums leading-none text-white sm:text-5xl"
          :class="{ 'animate-pulse text-fun-amber': urgent }"
        >
          {{ clock }}
        </p>
      </div>
    </div>

    <div class="relative mt-8 flex-1">
      <div class="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full bg-white/10 ring-1 ring-white/10">
        <div
          class="h-full rounded-full bg-gradient-to-r from-fun-teal via-fun-amber to-fun-pink transition-[width] duration-150 ease-linear"
          :style="{ width: `${elapsed * 100}%` }"
        />
      </div>
      <div class="finish-flag" aria-hidden="true">
        <span class="finish-flag-cloth" />
        <span class="finish-flag-pole" />
      </div>
      <div
        class="rocket-wrap z-10 transition-[left] duration-150 ease-linear"
        :class="{ 'rocket-bounce': finished }"
        :style="{ left: rocketLeft }"
        aria-hidden="true"
      >
        <span class="rocket-flame" :class="{ 'rocket-flame-active': running && !finished }" />
        <span class="rocket-fin rocket-fin-top" />
        <span class="rocket-fin rocket-fin-bottom" />
        <span class="rocket-body">
          <span class="rocket-window" />
        </span>
        <span class="rocket-nose" />
      </div>
      <div
        v-if="running && !finished"
        class="absolute top-1/2 z-0 h-16 w-16 -translate-y-1/2 rounded-full bg-fun-amber/30 blur-xl"
        :style="{ left: rocketLeft }"
        aria-hidden="true"
      />
    </div>

    <div class="relative mt-6 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/50">
      <span>🪐</span>
      <span>{{ finished ? 'Tempo scaduto' : 'Ogni secondo è un passo verso il traguardo' }}</span>
      <span>⭐</span>
    </div>

    <div
      v-if="finished"
      class="pointer-events-none absolute inset-0 flex items-end justify-center gap-2 pb-5 text-3xl"
      aria-hidden="true"
    >
      <span class="animate-bounce">🎉</span>
      <span class="animate-bounce [animation-delay:120ms]">🚀</span>
      <span class="animate-bounce [animation-delay:240ms]">🎊</span>
    </div>
  </div>
</template>

<style scoped>
.rocket-moon {
  position: absolute;
  right: 10%;
  top: 8%;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  background: #e2e8f0;
  box-shadow: inset -10px 0 0 rgba(15, 23, 42, 0.55);
  opacity: 0.9;
}

.finish-flag {
  position: absolute;
  right: 0;
  top: 50%;
  width: 2rem;
  height: 2.5rem;
  transform: translateY(-165%);
}

.finish-flag-pole {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 2px;
  height: 2.5rem;
  border-radius: 999px;
  background: #e2e8f0;
}

.finish-flag-cloth {
  position: absolute;
  right: 2px;
  top: 0;
  width: 1.6rem;
  height: 1.1rem;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 2px;
  background: repeating-conic-gradient(#f8fafc 0 25%, #0f172a 0 50%) 50% / 0.4rem 0.4rem;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.35);
}

.rocket-wrap {
  position: absolute;
  top: 50%;
  width: 4.5rem;
  height: 2.5rem;
  transform: translateY(-50%);
}

.rocket-body {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  width: 2.8rem;
  height: 1.45rem;
  transform: translateY(-50%);
  border-radius: 999px 0.55rem 0.55rem 999px;
  background: linear-gradient(180deg, #ffffff 0%, #dbeafe 58%, #93c5fd 100%);
  box-shadow:
    inset 0 -4px 8px rgba(30, 64, 175, 0.28),
    0 6px 12px rgba(15, 23, 42, 0.35);
}

.rocket-window {
  position: absolute;
  right: 0.55rem;
  top: 50%;
  width: 0.68rem;
  height: 0.68rem;
  transform: translateY(-50%);
  border-radius: 999px;
  border: 2px solid #ffffff;
  background: radial-gradient(circle at 35% 35%, #ffffff 0 18%, #60a5fa 45%, #1d4ed8 100%);
  box-shadow: 0 0 8px rgba(96, 165, 250, 0.9);
}

.rocket-nose {
  position: absolute;
  right: 0;
  top: 50%;
  width: 0;
  height: 0;
  transform: translateY(-50%);
  border-top: 0.75rem solid transparent;
  border-bottom: 0.75rem solid transparent;
  border-left: 1.05rem solid #fb7185;
  filter: drop-shadow(0 2px 2px rgba(15, 23, 42, 0.25));
}

.rocket-fin {
  position: absolute;
  left: 0.7rem;
  width: 0.9rem;
  height: 0.85rem;
  background: #fb7185;
  clip-path: polygon(0 50%, 100% 0, 100% 100%);
  filter: drop-shadow(0 2px 2px rgba(15, 23, 42, 0.2));
}

.rocket-fin-top {
  top: -0.05rem;
  transform: rotate(-24deg);
}

.rocket-fin-bottom {
  bottom: -0.05rem;
  transform: rotate(24deg) scaleY(-1);
}

.rocket-flame {
  position: absolute;
  left: 0;
  top: 50%;
  width: 1rem;
  height: 0.9rem;
  transform: translateY(-50%);
  clip-path: polygon(100% 50%, 0 0, 26% 50%, 0 100%);
  background: linear-gradient(90deg, #f97316 0%, #fbbf24 55%, #fef3c7 100%);
  opacity: 0;
  filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.9));
}

.rocket-flame-active {
  opacity: 1;
  animation: rocket-flame 0.18s ease-in-out infinite alternate;
}

.rocket-bounce {
  animation: rocket-bounce 0.7s ease-in-out infinite alternate;
}

@keyframes rocket-flame {
  from {
    transform: translateY(-50%) scaleX(0.75) scaleY(0.88);
  }
  to {
    transform: translateY(-50%) scaleX(1.15) scaleY(1.06);
  }
}

@keyframes rocket-bounce {
  from {
    transform: translateY(-50%) translateY(0);
  }
  to {
    transform: translateY(-50%) translateY(-0.35rem);
  }
}
</style>
