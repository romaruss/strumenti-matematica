<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{ count: number }>();

type RectBox = { left: number; top: number; width: number; height: number };
type Gesture =
  | { kind: 'paint'; visited: Set<number> }
  | { kind: 'rect'; startX: number; startY: number; base: Set<number> };

const boardEl = ref<HTMLElement | null>(null);
const selected = ref<Set<number>>(new Set());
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
  if (props.count >= 100) return 'clamp(20px, 4vw, 28px)';
  if (props.count >= 20) return 'clamp(18px, 4.8vw, 36px)';
  if (props.count >= 10) return 'clamp(22px, 5.4vw, 46px)';
  return 'clamp(36px, 7vw, 58px)';
});

const dotGap = computed(() => 'calc(var(--dot-size) * 0.28)');

watch(
  () => props.count,
  () => {
    selected.value = new Set();
    gesture = null;
    selectionRect.value = null;
  },
);

function isSelected(index: number) {
  return selected.value.has(index);
}

function dotColor(index: number) {
  if (isSelected(index)) {
    return 'bg-fun-amber ring-4 ring-white shadow-[0_0_18px_rgba(251,191,36,0.95)]';
  }
  if (props.count === 20 && index >= 10) return 'bg-fun-red';
  return 'bg-fun-green';
}

function toggleDot(index: number) {
  const next = new Set(selected.value);
  if (next.has(index)) next.delete(index);
  else next.add(index);
  selected.value = next;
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
    if (overlaps) next.add(Number(dot.dataset.dotIndex));
  }
  selected.value = next;
}

function onPointerDown(event: PointerEvent) {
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
    base: new Set(selected.value),
  };
  selectionRect.value = { left: point.x, top: point.y, width: 0, height: 0 };
}

function onPointerMove(event: PointerEvent) {
  if (!gesture) return;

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
  gesture = null;
  selectionRect.value = null;
}

defineExpose({ reset });
</script>

<template>
  <div
    ref="boardEl"
    class="relative flex min-h-[18rem] w-full flex-1 touch-none select-none items-center justify-center overflow-hidden rounded-3xl bg-slate-50 p-2 sm:p-6"
    :style="{ '--dot-size': dotSize, '--dot-gap': dotGap }"
    @pointerdown.prevent="onPointerDown"
    @pointermove.prevent="onPointerMove"
    @pointerup="endGesture"
    @pointercancel="endGesture"
  >
    <div class="flex flex-col items-center">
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
            :aria-label="`Pallino ${index + 1}`"
            :aria-pressed="isSelected(index)"
            @keydown.enter.prevent="toggleDot(index)"
            @keydown.space.prevent="toggleDot(index)"
          />
        </div>
      </div>
    </div>

    <div
      v-if="selectionRect"
      class="pointer-events-none absolute rounded-lg border-2 border-brand-500 bg-brand-400/20"
      :style="{
        left: `${selectionRect.left}px`,
        top: `${selectionRect.top}px`,
        width: `${selectionRect.width}px`,
        height: `${selectionRect.height}px`,
      }"
    />
  </div>
</template>
