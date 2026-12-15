<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { EquivalenzaUnit } from '@/utils/generateEquivalenza';

interface TableCell {
  value: string;
  fixed: boolean;
  toggled: boolean;
}

const props = withDefaults(
  defineProps<{
    units: EquivalenzaUnit[];
    fromIndex: number;
    toIndex: number;
    interactive?: boolean;
    markerIndex?: number;
    disabled?: boolean;
    tableCells?: Record<number, TableCell>;
    tableDisabled?: boolean;
    commaEnabled?: boolean;
    commaAfter?: number | null;
  }>(),
  {
    interactive: false,
    markerIndex: 0,
    disabled: false,
    tableCells: () => ({}),
    tableDisabled: false,
    commaEnabled: false,
    commaAfter: null,
  },
);

const emit = defineEmits<{
  (e: 'update:markerIndex', value: number): void;
  (e: 'toggle-cell', index: number): void;
  (e: 'toggle-comma', index: number): void;
}>();

const scale = ref<HTMLElement | null>(null);
const dragging = ref(false);
const dragIndex = ref(props.markerIndex);

const activeMarker = computed(() => (dragging.value ? dragIndex.value : props.markerIndex));

watch(
  () => props.markerIndex,
  (value) => {
    dragIndex.value = value;
  },
);

watch(
  () => props.fromIndex,
  () => {
    dragIndex.value = props.markerIndex;
  },
);

function unitFromPoint(x: number, y: number): number | null {
  const element = document.elementFromPoint(x, y);
  const unit = element?.closest<HTMLElement>('[data-unit-index]');
  if (!unit || !scale.value?.contains(unit)) return null;
  const index = Number(unit.dataset.unitIndex);
  return Number.isInteger(index) ? index : null;
}

function startDrag(event: PointerEvent) {
  if (!props.interactive || props.disabled) return;
  event.preventDefault();
  dragging.value = true;
  dragIndex.value = props.markerIndex;
  scale.value?.setPointerCapture(event.pointerId);
}

function moveDrag(event: PointerEvent) {
  if (!dragging.value) return;
  const index = unitFromPoint(event.clientX, event.clientY);
  if (index !== null) dragIndex.value = index;
}

function endDrag(event: PointerEvent) {
  if (!dragging.value) return;
  dragging.value = false;
  const index = unitFromPoint(event.clientX, event.clientY) ?? dragIndex.value;
  try {
    scale.value?.releasePointerCapture(event.pointerId);
  } catch {
    /* pointer capture già rilasciato */
  }
  if (index !== props.markerIndex) emit('update:markerIndex', index);
}

function selectUnit(index: number) {
  if (!props.interactive || props.disabled || index === props.markerIndex) return;
  emit('update:markerIndex', index);
}
</script>

<template>
  <div class="space-y-2">
    <div
      ref="scale"
      class="relative flex gap-2 overflow-x-auto px-0.5 py-1"
      @pointermove="moveDrag"
      @pointerup="endDrag"
      @pointercancel="endDrag"
    >
      <div
        v-for="(unit, index) in units"
        :key="unit.symbol"
        class="flex min-w-[4.3rem] flex-1 flex-col items-center gap-1.5 sm:min-w-[5.2rem]"
      >
        <button
          type="button"
          :data-unit-index="index"
          class="relative flex min-h-[4.4rem] w-full flex-col items-center justify-center rounded-2xl border-2 bg-white px-1 py-1.5 shadow-sm transition"
          :class="[
            index === fromIndex
              ? 'border-fun-amber bg-fun-amber/10'
              : index === toIndex
                ? 'border-fun-green bg-fun-green/10'
                : 'border-brand-100',
            interactive ? 'cursor-pointer' : '',
          ]"
          :aria-label="`${unit.symbol}, ${unit.name}`"
          @click="selectUnit(index)"
        >
          <span class="font-display text-lg font-bold text-slate-800">{{ unit.symbol }}</span>
          <span class="text-center text-[10px] font-semibold leading-tight text-slate-500">
            {{ unit.name }}
          </span>
          <span
            v-if="interactive && index === activeMarker"
            class="absolute inset-1 flex cursor-grab touch-none items-end justify-end rounded-xl bg-fun-amber/60 pb-1 pr-1 text-6xl font-black leading-none text-white ring-2 ring-fun-orange shadow-fun active:cursor-grabbing"
            aria-hidden="true"
            @pointerdown="startDrag"
            @click.stop
          >
            ,
          </span>
        </button>
        <div v-if="tableCells[index]" class="relative">
          <button
            type="button"
            :data-table-index="index"
            class="flex h-11 w-11 items-center justify-center rounded-xl border-2 font-display text-xl font-bold transition"
            :class="[
              tableCells[index].fixed
                ? 'border-brand-200 bg-brand-100 text-brand-700'
                : tableCells[index].toggled
                  ? 'border-fun-amber bg-fun-amber/15 text-fun-amber'
                  : 'border-dashed border-brand-200 bg-white text-slate-300 hover:border-brand-400 hover:bg-brand-50',
              tableDisabled ? 'cursor-not-allowed opacity-60' : '',
            ]"
            :disabled="tableDisabled || tableCells[index].fixed"
            :aria-label="
              tableCells[index].fixed
                ? `Cifra ${tableCells[index].value} su ${unit.name}`
                : tableCells[index].toggled
                  ? `Togli lo zero da ${unit.name}`
                  : `Aggiungi uno zero su ${unit.name}`
            "
            @click="emit('toggle-cell', index)"
          >
            {{ tableCells[index].value }}
          </button>
          <button
            v-if="commaEnabled && index < units.length - 1"
            type="button"
            :data-comma-slot="index"
            class="absolute left-full top-1/2 z-20 flex h-9 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-display text-lg font-black leading-none transition"
            :class="
              commaAfter === index
                ? 'border-fun-orange bg-fun-amber/20 text-fun-orange shadow-sm'
                : 'border-transparent bg-white/80 text-brand-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-500'
            "
            :aria-label="
              commaAfter === index
                ? `Togli la virgola dopo ${unit.name}`
                : `Metti la virgola dopo ${unit.name}`
            "
            :aria-pressed="commaAfter === index"
            :disabled="tableDisabled"
            @click.stop="emit('toggle-comma', index)"
          >
            ,
          </button>
        </div>
      </div>
    </div>
    <p v-if="interactive" class="text-center text-xs font-semibold text-slate-500">
      Trascina il quadratino con la virgola sulla marca giusta.
    </p>
  </div>
</template>
