<script setup lang="ts">
import { computed } from 'vue'
import {
  ICON_FILLS,
  getVisualIcon,
  type IconFill,
  type IconShape,
} from '@/config/visualIcons'

const props = withDefaults(
  defineProps<{
    name: string
    x?: number
    y?: number
    size?: number
    tone?: 'normal' | 'accent' | 'muted'
  }>(),
  { x: 0, y: 0, size: 24, tone: 'normal' },
)

const definition = computed(() => getVisualIcon(props.name))
const stroke = computed(() => {
  if (props.tone === 'accent') return '#57534e'
  if (props.tone === 'muted') return '#a8a29e'
  return '#44403c'
})
const fills = computed(() => {
  if (props.tone === 'accent') {
    return { none: 'none', soft: '#d6d3d1', mid: '#a8a29e', dark: '#57534e' } as Record<
      IconFill,
      string
    >
  }
  if (props.tone === 'muted') {
    return { none: 'none', soft: '#f5f5f4', mid: '#e7e5e4', dark: '#d6d3d1' } as Record<
      IconFill,
      string
    >
  }
  return ICON_FILLS
})

const transform = computed(() => `translate(${props.x} ${props.y}) scale(${props.size / 40})`)

function fillFor(shape: IconShape): string {
  return 'fill' in shape && shape.fill ? fills.value[shape.fill] : fills.value.none
}
</script>

<template>
  <g :transform="transform" :stroke="stroke" fill="none">
    <template v-for="(shape, index) in definition.shapes" :key="index">
      <rect
        v-if="shape.type === 'rect'"
        :x="shape.x"
        :y="shape.y"
        :width="shape.w"
        :height="shape.h"
        :rx="shape.rx ?? 0"
        :fill="fillFor(shape)"
        stroke-width="1.8"
      />
      <circle
        v-else-if="shape.type === 'circle'"
        :cx="shape.cx"
        :cy="shape.cy"
        :r="shape.r"
        :fill="fillFor(shape)"
        stroke-width="1.8"
      />
      <ellipse
        v-else-if="shape.type === 'ellipse'"
        :cx="shape.cx"
        :cy="shape.cy"
        :rx="shape.rx"
        :ry="shape.ry"
        :fill="fillFor(shape)"
        stroke-width="1.8"
      />
      <line
        v-else-if="shape.type === 'line'"
        :x1="shape.x1"
        :y1="shape.y1"
        :x2="shape.x2"
        :y2="shape.y2"
        stroke-width="1.8"
        stroke-linecap="round"
      />
      <polyline
        v-else-if="shape.type === 'polyline'"
        :points="shape.points"
        :fill="shape.closed ? fillFor(shape) : 'none'"
        stroke-width="1.8"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
      <path
        v-else
        :d="shape.d"
        :fill="fillFor(shape)"
        stroke-width="1.8"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    </template>
  </g>
</template>
