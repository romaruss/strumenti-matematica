<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    names: string[];
    spinning?: boolean;
    winner?: string | null;
  }>(),
  { spinning: false, winner: null },
);

const reelNames = ref(['', '', '']);
let cycleHandle: ReturnType<typeof setInterval> | null = null;

function randomName() {
  if (!props.names.length) return '—';
  return props.names[Math.floor(Math.random() * props.names.length)] ?? '—';
}

function stopCycle() {
  if (cycleHandle !== null) {
    clearInterval(cycleHandle);
    cycleHandle = null;
  }
}

function startCycle() {
  stopCycle();
  reelNames.value = [randomName(), randomName(), randomName()];
  cycleHandle = setInterval(() => {
    reelNames.value = [randomName(), randomName(), randomName()];
  }, 75);
}

watch(
  () => props.spinning,
  (spinning) => {
    if (spinning) startCycle();
    else stopCycle();
  },
  { immediate: true },
);

onBeforeUnmount(stopCycle);

const sideNames = computed(() => {
  const pool = props.names.length ? props.names : [props.winner ?? '—'];
  return [pool[0] ?? '—', pool[1] ?? pool[0] ?? '—'];
});
const leftName = computed(() => (props.spinning ? reelNames.value[0] : sideNames.value[0]));
const centerName = computed(() =>
  props.spinning ? reelNames.value[1] : props.winner ?? sideNames.value[0],
);
const rightName = computed(() => (props.spinning ? reelNames.value[2] : sideNames.value[1]));
</script>

<template>
  <div class="relative mx-auto w-full max-w-[26rem]">
    <div
      class="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-600 to-fun-pink p-3 shadow-fun-lg ring-4 ring-white"
    >
      <div class="mb-2 flex items-center justify-between px-2">
        <span class="font-display text-sm font-black uppercase tracking-[0.2em] text-white/80">
          Nomi in festa
        </span>
        <span class="flex gap-1" aria-hidden="true">
          <span class="h-2 w-2 animate-pulse rounded-full bg-fun-amber" />
          <span class="h-2 w-2 animate-pulse rounded-full bg-fun-green [animation-delay:120ms]" />
          <span class="h-2 w-2 animate-pulse rounded-full bg-fun-blue [animation-delay:240ms]" />
        </span>
      </div>

      <div class="relative rounded-[1.5rem] bg-slate-900/80 p-2 shadow-inner">
        <div class="absolute inset-x-0 top-1/2 z-10 h-1 -translate-y-1/2 bg-fun-amber/70 shadow-[0_0_18px_rgba(251,191,36,0.9)]" />
        <div class="grid grid-cols-[1fr_1.35fr_1fr] items-stretch gap-1.5">
          <div
            class="flex h-36 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 px-1 text-center ring-1 ring-white/10 sm:h-44"
          >
            <span
              class="line-clamp-3 break-words text-xs font-extrabold leading-tight text-white/60 transition sm:text-sm"
              :class="{ 'blur-[1px]': spinning }"
            >
              {{ leftName }}
            </span>
          </div>
          <div
            class="relative flex h-36 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-fun-amber/30 via-slate-800 to-fun-pink/30 px-2 text-center shadow-[inset_0_0_30px_rgba(251,191,36,0.25)] ring-2 ring-fun-amber/70 sm:h-44"
          >
            <span
              class="line-clamp-4 break-words font-display text-xl font-black leading-tight text-white transition sm:text-2xl"
              :class="{ 'blur-[1px]': spinning, 'animate-pop': !spinning && winner }"
            >
              {{ centerName }}
            </span>
          </div>
          <div
            class="flex h-36 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 px-1 text-center ring-1 ring-white/10 sm:h-44"
          >
            <span
              class="line-clamp-3 break-words text-xs font-extrabold leading-tight text-white/60 transition sm:text-sm"
              :class="{ 'blur-[1px]': spinning }"
            >
              {{ rightName }}
            </span>
          </div>
        </div>
      </div>

      <div class="mt-2 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-white/70">
        <span>🎰</span>
        <span>{{ spinning ? 'Estrazione in corso…' : 'Premi Estrai' }}</span>
        <span>🎰</span>
      </div>
    </div>

    <div
      class="absolute -right-3 top-16 flex h-28 w-6 flex-col items-center rounded-full bg-slate-800 p-1 shadow-lg ring-2 ring-white/60"
      aria-hidden="true"
    >
      <div
        class="h-5 w-5 rounded-full bg-fun-red shadow-[0_0_12px_rgba(248,113,113,0.9)] transition-transform duration-300"
        :class="{ 'translate-y-12': spinning }"
      />
      <div class="mt-auto h-14 w-1 rounded-full bg-slate-500" />
    </div>
  </div>
</template>
