<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    names: string[];
    spinning?: boolean;
    winner?: string | null;
  }>(),
  { spinning: false, winner: null },
);

const cards = [
  { x: -6.5, y: 0.75, rotate: -18, delay: '0ms' },
  { x: -3.25, y: 0.1, rotate: -9, delay: '90ms' },
  { x: 0, y: -0.35, rotate: 0, delay: '180ms' },
  { x: 3.25, y: 0.1, rotate: 9, delay: '270ms' },
  { x: 6.5, y: 0.75, rotate: 18, delay: '360ms' },
];

const showWinner = computed(() => !props.spinning && Boolean(props.winner));
const decorativeName = computed(() => props.names[0] ?? '?');

function cardStyle(index: number) {
  const card = cards[index] ?? cards[0];
  return {
    transform: `translateX(${card.x}rem) translateY(${card.y}rem) rotate(${card.rotate}deg)`,
    zIndex: index === 2 ? 10 : index + 1,
    animationDelay: card.delay,
  };
}
</script>

<template>
  <div class="relative mx-auto flex h-[17rem] w-full max-w-[30rem] items-center justify-center sm:h-[18rem]">
    <div class="absolute inset-8 rounded-full bg-fun-purple/15 blur-3xl" aria-hidden="true" />
    <span class="absolute left-6 top-6 animate-float text-2xl" aria-hidden="true">✨</span>
    <span class="absolute right-8 top-12 animate-float text-xl [animation-delay:300ms]" aria-hidden="true">⭐</span>
    <span class="absolute bottom-8 left-12 animate-float text-xl [animation-delay:600ms]" aria-hidden="true">💫</span>

    <div
      v-for="(card, index) in cards"
      :key="`${card.x}-${index}`"
      class="absolute h-[13.5rem] w-[9rem] [perspective:1000px]"
      :class="{ 'animate-wiggle': spinning }"
      :style="cardStyle(index)"
    >
      <div
        class="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d]"
        :class="{ '[transform:rotateY(180deg)]': showWinner && index === 2 }"
      >
        <div
          class="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[1.35rem] bg-gradient-to-br from-brand-600 via-brand-500 to-fun-pink shadow-fun-lg ring-4 ring-white [backface-visibility:hidden]"
        >
          <span class="text-4xl drop-shadow" aria-hidden="true">🎴</span>
          <span class="font-display text-xs font-black uppercase tracking-[0.2em] text-white/80">
            Nomi
          </span>
          <span class="text-[10px] font-bold text-white/60">Mescola e pesca</span>
        </div>
        <div
          class="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-hidden rounded-[1.35rem] bg-gradient-to-br from-fun-amber via-fun-orange to-fun-pink p-3 text-center shadow-fun-lg ring-4 ring-white [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <span class="text-2xl" aria-hidden="true">🌟</span>
          <span class="line-clamp-5 break-words font-display text-xl font-black leading-tight text-white drop-shadow">
            {{ showWinner ? winner : decorativeName }}
          </span>
          <span class="text-[10px] font-black uppercase tracking-[0.2em] text-white/80">
            Estratto
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
