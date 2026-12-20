<script setup lang="ts">
import { computed } from 'vue';
import { TIMER_STYLES, type TimerStyle } from '@/utils/toolConfig';
import { formatClock } from '@/utils/timeFormat';

const props = defineProps<{
  remainingMs: number;
  durationMs: number;
  running: boolean;
  finished: boolean;
  style: TimerStyle;
}>();

const emit = defineEmits<{
  (e: 'toggle'): void;
  (e: 'reset'): void;
  (e: 'addMinute'): void;
  (e: 'close'): void;
}>();

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const progress = computed(() =>
  props.durationMs > 0 ? Math.min(1, Math.max(0, props.remainingMs / props.durationMs)) : 0,
);
const dashOffset = computed(() => CIRCUMFERENCE * (1 - progress.value));
const clock = computed(() => formatClock(props.remainingMs));
const urgent = computed(() => props.remainingMs > 0 && props.remainingMs <= 10_000);
const styleMeta = computed(
  () => TIMER_STYLES.find((item) => item.value === props.style) ?? TIMER_STYLES[0],
);
const themeClass = computed(() => {
  if (props.style === 'hourglass') {
    return 'bg-gradient-to-br from-fun-amber via-fun-orange to-fun-pink';
  }
  if (props.style === 'rocket') {
    return 'bg-gradient-to-br from-slate-950 via-brand-900 to-brand-700';
  }
  return 'bg-gradient-to-br from-brand-800 via-brand-600 to-fun-purple';
});
const statusLabel = computed(() => {
  if (props.finished) return 'Tempo scaduto!';
  if (props.running) return 'In corso';
  if (props.remainingMs < props.durationMs) return 'In pausa';
  return 'Pronto';
});
const startLabel = computed(() => {
  if (props.running) return 'Pausa';
  if (props.finished || props.remainingMs <= 0) return 'Ricomincia';
  if (props.remainingMs < props.durationMs) return 'Riprendi';
  return 'Avvia';
});
</script>

<template>
  <div
    class="flex h-screen w-screen select-none flex-col overflow-hidden p-3 text-white"
    :class="themeClass"
  >
    <div
      class="flex shrink-0 items-center justify-between gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-white/75"
    >
      <span class="truncate">{{ styleMeta.emoji }} {{ styleMeta.label }}</span>
      <button
        type="button"
        class="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold normal-case tracking-normal text-white transition hover:bg-white/25 active:scale-95"
        aria-label="Chiudi mini timer"
        @click="emit('close')"
      >
        Chiudi
      </button>
    </div>

    <div class="flex min-h-0 flex-1 flex-col items-center justify-center">
      <div class="relative flex h-28 w-28 items-center justify-center">
        <svg class="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="8" />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            :stroke="urgent ? '#ffffff' : '#fde68a'"
            stroke-width="8"
            stroke-linecap="round"
            :stroke-dasharray="CIRCUMFERENCE"
            :stroke-dashoffset="dashOffset"
            class="transition-[stroke-dashoffset] duration-150 ease-linear"
          />
        </svg>
        <div class="relative flex flex-col items-center text-center">
          <span class="text-[8px] font-black uppercase tracking-[0.2em] text-white/60">Tempo</span>
          <span
            class="font-display text-[1.75rem] font-black leading-none tabular-nums drop-shadow"
            :class="{ 'animate-pulse': urgent }"
          >
            {{ clock }}
          </span>
          <span class="mt-1 text-[8px] font-bold text-white/70">{{ statusLabel }}</span>
        </div>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        class="flex-1 rounded-xl bg-white px-3 py-2 font-display text-sm font-bold text-slate-900 shadow transition hover:bg-white/90 active:scale-95"
        @click="emit('toggle')"
      >
        {{ startLabel }}
      </button>
      <button
        type="button"
        class="rounded-xl bg-white/20 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-white/30 active:scale-95"
        aria-label="Aggiungi un minuto"
        @click="emit('addMinute')"
      >
        +1 min
      </button>
      <button
        type="button"
        class="rounded-xl bg-white/20 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-white/30 active:scale-95"
        @click="emit('reset')"
      >
        Azzera
      </button>
    </div>
  </div>
</template>
