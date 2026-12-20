<script setup lang="ts">
import type { EquivalenzaUnit } from '@/utils/generateEquivalenza';

interface TableCell {
  value: string;
  fixed: boolean;
  toggled: boolean;
}

withDefaults(
  defineProps<{
    units: EquivalenzaUnit[];
    fromIndex: number;
    toIndex: number;
    disabled?: boolean;
    tableCells?: Record<number, TableCell>;
    tableDisabled?: boolean;
    commaEnabled?: boolean;
    commaAfter?: number | null;
  }>(),
  {
    disabled: false,
    tableCells: () => ({}),
    tableDisabled: false,
    commaEnabled: false,
    commaAfter: null,
  },
);

const emit = defineEmits<{
  (e: 'toggle-cell', index: number): void;
  (e: 'toggle-comma', index: number): void;
}>();
</script>

<template>
  <div class="space-y-2">
    <div class="relative flex gap-2 overflow-x-auto px-0.5 py-1">
      <div
        v-for="(unit, index) in units"
        :key="unit.symbol"
        class="flex min-w-[4.3rem] flex-1 flex-col items-center gap-1.5 sm:min-w-[5.2rem]"
      >
        <div
          class="relative flex min-h-[4.4rem] w-full flex-col items-center justify-center rounded-2xl border-2 bg-white px-1 py-1.5 shadow-sm transition"
          :class="[
            index === fromIndex
              ? 'border-fun-amber bg-fun-amber/10'
              : index === toIndex
                ? 'border-fun-green bg-fun-green/10'
                : 'border-brand-100',
          ]"
          :aria-label="`${unit.symbol}, ${unit.name}`"
        >
          <span class="font-display text-lg font-bold text-slate-800">{{ unit.symbol }}</span>
          <span class="text-center text-[10px] font-semibold leading-tight text-slate-500">
            {{ unit.name }}
          </span>
        </div>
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
  </div>
</template>
