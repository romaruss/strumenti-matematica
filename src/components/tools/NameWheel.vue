<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    names: string[];
    eliminated?: string[];
    rotation: number;
    spinning?: boolean;
  }>(),
  { eliminated: () => [], spinning: false },
);

const SIZE = 360;
const CENTER = SIZE / 2;
const RADIUS = 166;
const LABEL_RADIUS = 108;
const COLORS = [
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f59e0b',
  '#3b82f6',
  '#ef4444',
  '#10b981',
  '#6366f1',
];

const eliminatedSet = computed(() => new Set(props.eliminated));
const slice = computed(() => 360 / Math.max(1, props.names.length));
const showLabels = computed(() => props.names.length > 0 && props.names.length <= 28);
const fontSize = computed(() => {
  if (props.names.length <= 8) return 16;
  if (props.names.length <= 14) return 13;
  if (props.names.length <= 20) return 11;
  return 9;
});
const maxChars = computed(() => {
  if (props.names.length <= 12) return 16;
  if (props.names.length <= 20) return 12;
  return 9;
});

function polar(angle: number, radius: number) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
}

function segmentPath(index: number) {
  if (props.names.length === 1) {
    return `M ${CENTER} ${CENTER - RADIUS} A ${RADIUS} ${RADIUS} 0 1 1 ${CENTER - 0.01} ${CENTER - RADIUS} Z`;
  }
  const startAngle = index * slice.value;
  const endAngle = (index + 1) * slice.value;
  const start = polar(startAngle, RADIUS);
  const end = polar(endAngle, RADIUS);
  const largeArc = slice.value > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

function labelTransform(index: number) {
  return `rotate(${index * slice.value + slice.value / 2} ${CENTER} ${CENTER})`;
}

function labelFlipTransform(index: number) {
  const mid = index * slice.value + slice.value / 2;
  return mid > 90 && mid < 270
    ? `rotate(180 ${CENTER} ${CENTER - LABEL_RADIUS})`
    : undefined;
}

function shortName(name: string) {
  if (name.length <= maxChars.value) return name;
  return `${name.slice(0, maxChars.value - 1)}…`;
}
</script>

<template>
  <div
    class="relative mx-auto aspect-square w-full max-w-[min(23rem,72vw)] select-none lg:w-[min(23rem,100cqh,100cqw)] lg:max-w-none"
    role="img"
    :aria-label="`Ruota con ${names.length} nomi`"
  >
    <div class="absolute inset-0 rounded-full bg-brand-500/10 blur-2xl" aria-hidden="true" />
    <div
      class="absolute inset-0 rounded-full bg-white shadow-fun-lg ring-8 ring-white"
      :class="{ 'transition-transform duration-[3600ms] ease-out': spinning }"
      :style="{ transform: `rotate(${rotation}deg)` }"
    >
      <svg :viewBox="`0 0 ${SIZE} ${SIZE}`" class="h-full w-full drop-shadow-sm">
        <defs>
          <radialGradient id="wheel-hub" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="#ede9fe" />
          </radialGradient>
        </defs>
        <circle :cx="CENTER" :cy="CENTER" :r="RADIUS + 3" fill="#ffffff" />
        <g v-for="(name, index) in names" :key="`${name}-${index}`">
          <path
            :d="segmentPath(index)"
            :fill="eliminatedSet.has(name) ? '#e2e8f0' : COLORS[index % COLORS.length]"
            stroke="#ffffff"
            stroke-width="1.5"
          />
          <g v-if="showLabels" :transform="labelTransform(index)">
            <text
              :x="CENTER"
              :y="CENTER - LABEL_RADIUS"
              text-anchor="middle"
              :font-size="fontSize"
              font-family="Nunito, system-ui, sans-serif"
              font-weight="800"
              :fill="eliminatedSet.has(name) ? '#94a3b8' : '#ffffff'"
              :transform="labelFlipTransform(index)"
              style="paint-order: stroke; stroke: rgba(30, 41, 59, 0.18); stroke-width: 2px"
            >
              {{ shortName(name) }}
            </text>
          </g>
        </g>
        <circle :cx="CENTER" :cy="CENTER" r="43" fill="url(#wheel-hub)" stroke="#ddd6fe" stroke-width="4" />
        <text
          :x="CENTER"
          :y="CENTER + 2"
          text-anchor="middle"
          font-size="22"
          font-family="Nunito, system-ui, sans-serif"
          font-weight="900"
          fill="#7c3aed"
        >
          {{ names.length }}
        </text>
        <text
          :x="CENTER"
          :y="CENTER + 22"
          text-anchor="middle"
          font-size="10"
          font-family="Nunito, system-ui, sans-serif"
          font-weight="800"
          fill="#a78bfa"
        >
          NOMI
        </text>
      </svg>
    </div>

    <div
      class="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-2 text-3xl drop-shadow-md"
      aria-hidden="true"
    >
      🔻
    </div>
  </div>
</template>
