<script setup lang="ts">
import { nextTick, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    layout?: 'numeric' | 'text';
    allowPlus?: boolean;
    allowComma?: boolean;
    disabled?: boolean;
    input?: HTMLInputElement | null;
  }>(),
  { layout: 'numeric', allowPlus: false, allowComma: false, disabled: false, input: null },
);

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();

const root = ref<HTMLElement | null>(null);

const numericKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

const textRows = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ['à', 'è', 'é', 'ì', 'ò', 'ù'],
];

function targetInput(): HTMLInputElement | null {
  if (props.input) return props.input;
  const panel = root.value?.closest('.game-player-panel');
  const panelInput = panel?.querySelector<HTMLInputElement>('input.fun-input');
  if (panelInput) return panelInput;
  return document.activeElement instanceof HTMLInputElement ? document.activeElement : null;
}

function press(key: string) {
  if (props.disabled) return;

  const input = targetInput();
  const value = props.modelValue;
  const start = input?.selectionStart ?? value.length;
  const end = input?.selectionEnd ?? start;
  let nextValue: string;
  let caret = start;

  if (key === '⌫') {
    if (start !== end) {
      nextValue = value.slice(0, start) + value.slice(end);
      caret = start;
    } else if (start > 0) {
      nextValue = value.slice(0, start - 1) + value.slice(start);
      caret = start - 1;
    } else {
      return;
    }
  } else if (key === 'C') {
    nextValue = '';
    caret = 0;
  } else {
    const text = key === 'spazio' ? ' ' : key;
    nextValue = value.slice(0, start) + text + value.slice(end);
    caret = start + text.length;
  }

  emit('update:modelValue', nextValue);

  if (input) {
    void nextTick(() => {
      if (!document.contains(input)) return;
      input.focus({ preventScroll: true });
      input.setSelectionRange(caret, caret);
    });
  }
}

function label(key: string) {
  if (key === '⌫') return '⌫';
  if (key === 'C') return 'C';
  if (key === 'spazio') return 'spazio';
  return key;
}
</script>

<template>
  <div
    ref="root"
    class="touch-manipulation select-none"
    :class="layout === 'text' ? 'w-full max-w-xl' : 'w-full max-w-sm'"
  >
    <div v-if="layout === 'numeric'" class="grid grid-cols-3 gap-1.5">
      <button
        v-for="key in numericKeys"
        :key="key"
        type="button"
        class="flex h-10 items-center justify-center rounded-xl bg-white text-lg font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-11"
        :aria-label="key === '⌫' ? 'Cancella ultimo carattere' : key === 'C' ? 'Pulisci' : key"
        :disabled="disabled"
        @click="press(key)"
      >
        {{ label(key) }}
      </button>
      <button
        v-if="allowComma"
        type="button"
        class="col-span-3 flex h-9 items-center justify-center rounded-xl bg-brand-50 text-lg font-bold text-brand-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100"
        aria-label="Virgola"
        :disabled="disabled"
        @click="press(',')"
      >
        ,
      </button>
      <button
        v-if="allowPlus"
        type="button"
        class="col-span-3 flex h-9 items-center justify-center rounded-xl bg-brand-50 text-lg font-bold text-brand-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100"
        aria-label="Più"
        :disabled="disabled"
        @click="press('+')"
      >
        +
      </button>
    </div>

    <div v-else class="space-y-1">
      <div v-for="(row, rowIndex) in textRows" :key="rowIndex" class="flex justify-center gap-1">
        <button
          v-for="key in row"
          :key="key"
          type="button"
          class="flex h-9 min-w-0 flex-1 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10 sm:text-base"
          :aria-label="key"
          :disabled="disabled"
          @click="press(key)"
        >
          {{ key }}
        </button>
      </div>
      <div class="flex justify-center gap-1">
        <button
          type="button"
          class="flex h-9 min-w-0 flex-[4] items-center justify-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10"
          aria-label="Spazio"
          :disabled="disabled"
          @click="press('spazio')"
        >
          spazio
        </button>
        <button
          type="button"
          class="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10"
          aria-label="Cancella ultimo carattere"
          :disabled="disabled"
          @click="press('⌫')"
        >
          ⌫
        </button>
        <button
          type="button"
          class="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-700 shadow-sm ring-1 ring-brand-100 transition active:scale-95 active:bg-brand-100 sm:h-10"
          aria-label="Pulisci"
          :disabled="disabled"
          @click="press('C')"
        >
          C
        </button>
      </div>
    </div>
  </div>
</template>
