<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { QuantitaOcchioMode } from '@/utils/gameConfig';

const props = withDefaults(
  defineProps<{
    count: number;
    mode?: QuantitaOcchioMode;
    stage?: 1 | 2;
    disabled?: boolean;
    fill?: boolean;
  }>(),
  { mode: 'free', stage: 1, disabled: false, fill: false },
);

const emit = defineEmits<{
  (e: 'selection-change', counts: { first: number; second: number; total: number }): void;
}>();

type RectBox = { left: number; top: number; width: number; height: number };
type Gesture =
  | { kind: 'paint'; visited: Set<number> }
  | { kind: 'rect'; startX: number; startY: number; base: Set<number> };

const boardEl = ref<HTMLElement | null>(null);
const selected = ref<Set<number>>(new Set());
const firstSelected = ref<Set<number>>(new Set());
const secondSelected = ref<Set<number>>(new Set());
const selectionRect = ref<RectBox | null>(null);
let gesture: Gesture | null = null;

const rows = computed(() => {
  const total = Math.max(1, Math.floor(props.count));
  const result: number[][][] = [];
  for (let start = 0; start < total; start += 10) {
    const row = Array.from({ length: Math.min(10, total - start) }, (_, index) => start + index);
    const groups: number[][] = [];
    for (let groupStart = 0; groupStart < row.length; groupStart += 5) {
      groups.push(row.slice(groupStart, groupStart + 5));
    }
    result.push(groups);
  }
  return result;
});

const dotSize = computed(() => {
  let preferred: string;
  if (props.count >= 100) preferred = 'clamp(20px, 4vw, 28px)';
  else if (props.count >= 20) preferred = 'clamp(18px, 4.8vw, 36px)';
  else if (props.count >= 10) preferred = 'clamp(22px, 5.4vw, 46px)';
  else preferred = 'clamp(36px, 7vw, 58px)';

  const widthFactor = props.count >= 10 ? 13.24 : 6.12;
  const rows = Math.ceil(Math.max(1, props.count) / 10);
  const heightFactor = rows + (rows - 1) * 0.56 + (props.count >= 100 ? 1 : 0);
  return `min(${preferred}, calc((100cqi - 4px) / ${widthFactor}), calc((100cqh - 4px) / ${heightFactor}))`;
});

const dotGap = computed(() => 'calc(var(--dot-size) * 0.28)');

function activeSelection() {
  if (props.mode === 'operations') {
    return props.stage === 2 ? secondSelected : firstSelected;
  }
  return selected;
}

function getCounts() {
  const first =
    props.mode === 'operations' ? firstSelected.value.size : selected.value.size;
  const second = props.mode === 'operations' ? secondSelected.value.size : 0;
  return { first, second, total: first + second };
}

function emitSelection() {
  emit('selection-change', getCounts());
}

watch([() => props.count, () => props.mode], () => {
  reset();
});

function selectionGroup(index: number): 0 | 1 | 2 {
  if (props.mode === 'operations') {
    if (secondSelected.value.has(index)) return 2;
    if (firstSelected.value.has(index)) return 1;
    return 0;
  }
  return selected.value.has(index) ? 1 : 0;
}

function isSelected(index: number) {
  return selectionGroup(index) !== 0;
}

function dotColor(index: number) {
  const group = selectionGroup(index);
  if (group === 2) {
    return 'bg-fun-purple ring-4 ring-white shadow-[0_0_18px_rgba(167,139,250,0.95)]';
  }
  if (group === 1) {
    return 'bg-fun-amber ring-4 ring-white shadow-[0_0_18px_rgba(251,191,36,0.95)]';
  }
  if (props.count === 20 && index >= 10) return 'bg-fun-red';
  return 'bg-fun-green';
}

function toggleDot(index: number) {
  if (props.disabled) return;
  const target = activeSelection();
  const next = new Set(target.value);
  if (next.has(index)) next.delete(index);
  else next.add(index);
  target.value = next;
  emitSelection();
}

function localPoint(event: PointerEvent) {
  const bounds = boardEl.value?.getBoundingClientRect();
  return {
    x: event.clientX - (bounds?.left ?? 0),
    y: event.clientY - (bounds?.top ?? 0),
  };
}

function dotIndexAt(event: PointerEvent): number | null {
  const board = boardEl.value;
  if (!board) return null;
  const element = document.elementFromPoint(event.clientX, event.clientY);
  const dot = element?.closest<HTMLElement>('[data-dot-index]');
  if (!dot || !board.contains(dot)) return null;
  const index = Number(dot.dataset.dotIndex);
  return Number.isInteger(index) ? index : null;
}

function applyRectangle(box: RectBox) {
  const board = boardEl.value;
  if (!board || gesture?.kind !== 'rect') return;
  const bounds = board.getBoundingClientRect();
  const next = new Set(gesture.base);
  for (const dot of board.querySelectorAll<HTMLElement>('[data-dot-index]')) {
    const dotBounds = dot.getBoundingClientRect();
    const dotBox = {
      left: dotBounds.left - bounds.left,
      top: dotBounds.top - bounds.top,
      width: dotBounds.width,
      height: dotBounds.height,
    };
    const overlaps =
      dotBox.left < box.left + box.width &&
      dotBox.left + dotBox.width > box.left &&
      dotBox.top < box.top + box.height &&
      dotBox.top + dotBox.height > box.top;
    if (overlaps) {
      const index = Number(dot.dataset.dotIndex);
      if (next.has(index)) next.delete(index);
      else next.add(index);
    }
  }
  activeSelection().value = next;
  emitSelection();
}

function onPointerDown(event: PointerEvent) {
  if (props.disabled) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const board = boardEl.value;
  if (!board) return;

  board.setPointerCapture(event.pointerId);
  const dotIndex = dotIndexAt(event);
  if (dotIndex !== null) {
    gesture = { kind: 'paint', visited: new Set([dotIndex]) };
    toggleDot(dotIndex);
    return;
  }

  const point = localPoint(event);
  gesture = {
    kind: 'rect',
    startX: point.x,
    startY: point.y,
    base: new Set(activeSelection().value),
  };
  selectionRect.value = { left: point.x, top: point.y, width: 0, height: 0 };
}

function onPointerMove(event: PointerEvent) {
  if (!gesture || props.disabled) return;

  if (gesture.kind === 'paint') {
    const dotIndex = dotIndexAt(event);
    if (dotIndex !== null && !gesture.visited.has(dotIndex)) {
      gesture.visited.add(dotIndex);
      toggleDot(dotIndex);
    }
    return;
  }

  const point = localPoint(event);
  const box = {
    left: Math.min(gesture.startX, point.x),
    top: Math.min(gesture.startY, point.y),
    width: Math.abs(point.x - gesture.startX),
    height: Math.abs(point.y - gesture.startY),
  };
  selectionRect.value = box;
  applyRectangle(box);
}

function endGesture(event: PointerEvent) {
  const board = boardEl.value;
  if (board?.hasPointerCapture(event.pointerId)) board.releasePointerCapture(event.pointerId);
  gesture = null;
  selectionRect.value = null;
}

function reset() {
  selected.value = new Set();
  firstSelected.value = new Set();
  secondSelected.value = new Set();
  gesture = null;
  selectionRect.value = null;
  emitSelection();
}

defineExpose({ reset });
</script>

<template>
  <div
    ref="boardEl"
    class="relative flex w-full flex-1 touch-none select-none items-center justify-center rounded-3xl bg-slate-50 p-2 [container-type:size] sm:p-6"
    :class="fill ? 'min-h-0' : 'min-h-[18rem]'"
    @pointerdown.prevent="onPointerDown"
    @pointermove.prevent="onPointerMove"
    @pointerup="endGesture"
    @pointercancel="endGesture"
  >
    <div
      class="flex w-full flex-col items-center"
      :style="{ '--dot-size': dotSize, '--dot-gap': dotGap }"
    >
      <div
        v-for="(row, rowIndex) in rows"
        :key="rowIndex"
        class="flex items-center"
        :style="{
          marginTop:
            rowIndex === 0
              ? '0'
              : count >= 100 && rowIndex === 5
                ? 'var(--dot-size)'
                : 'calc(var(--dot-gap) * 2)',
        }"
      >
        <div
          v-for="(group, groupIndex) in row"
          :key="groupIndex"
          class="flex items-center"
          :style="{
            marginLeft: groupIndex === 0 ? '0' : 'var(--dot-size)',
            gap: 'var(--dot-gap)',
          }"
        >
          <button
            v-for="index in group"
            :key="index"
            type="button"
            class="relative shrink-0 rounded-full transition-[box-shadow,filter] duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-400"
            :class="dotColor(index)"
            :style="{ width: 'var(--dot-size)', height: 'var(--dot-size)' }"
            :data-dot-index="index"
            :data-dot-group="selectionGroup(index)"
            :aria-label="`Pallino ${index + 1}`"
            :aria-pressed="isSelected(index)"
            :aria-disabled="disabled"
            @keydown.enter.prevent="toggleDot(index)"
            @keydown.space.prevent="toggleDot(index)"
          />
        </div>
      </div>
    </div>

    <div class="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
      <div
        v-if="selectionRect"
        class="absolute rounded-lg border-2 border-brand-500 bg-brand-400/20"
        :style="{
          left: `${selectionRect.left}px`,
          top: `${selectionRect.top}px`,
          width: `${selectionRect.width}px`,
          height: `${selectionRect.height}px`,
        }"
      />
    </div>
  </div>
</template>
