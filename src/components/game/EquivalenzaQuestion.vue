<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import EquivalenzeScale from '@/components/game/EquivalenzeScale.vue';
import TouchKeyboard from '@/components/game/TouchKeyboard.vue';
import GameButton from '@/components/ui/GameButton.vue';
import { useAnswerFocus } from '@/composables/useAnswerFocus';
import {
  parseItalianNumber,
  placeValueDigits,
  type EquivalenzaQuestion,
} from '@/utils/generateEquivalenza';
import type { EquivalenzeConfig } from '@/utils/gameConfig';

const props = withDefaults(
  defineProps<{
    question: EquivalenzaQuestion;
    config: EquivalenzeConfig;
    duel?: boolean;
    disabled?: boolean;
  }>(),
  { duel: false, disabled: false },
);

const emit = defineEmits<{
  (e: 'submit', correct: boolean): void;
}>();

const answer = ref('');
const toggled = reactive<Record<number, boolean>>({});
const commaAfter = ref<number | null>(null);
const { bindInput, focusInput } = useAnswerFocus();

const showScale = computed(() => props.config.showScale);
const table = computed(() => props.config.showScale && props.config.tableMode);
const commaEnabled = computed(() => table.value && props.config.allowComma);
const digitalMode = computed(() => !table.value && (props.config.digitalAnswer || props.duel));

const initialDigits = computed(() =>
  placeValueDigits(props.question.value, props.question.fromIndex),
);
const targetDigits = computed(() =>
  placeValueDigits(props.question.answerValue, props.question.toIndex),
);

const tableRange = computed(() => {
  if (!table.value) return null;
  const indices = [
    ...initialDigits.value.keys(),
    ...targetDigits.value.keys(),
    props.question.fromIndex,
    props.question.toIndex,
  ];
  return {
    start: Math.max(0, Math.min(...indices)),
    end: Math.max(...indices),
  };
});

const tableCells = computed<Record<number, { value: string; fixed: boolean; toggled: boolean }>>(
  () => {
    if (!table.value) return {};
    const cells: Record<number, { value: string; fixed: boolean; toggled: boolean }> = {};
    for (let index = 0; index < props.question.units.length; index += 1) {
      const fixed = initialDigits.value.has(index);
      const isToggled = !fixed && toggled[index] === true;
      cells[index] = {
        value: initialDigits.value.get(index) ?? (isToggled ? '0' : ''),
        fixed,
        toggled: isToggled,
      };
    }
    return cells;
  },
);

const tableCorrect = computed(() => {
  if (!tableRange.value) return false;
  for (let index = tableRange.value.start; index <= tableRange.value.end; index += 1) {
    const expected = targetDigits.value.get(index) ?? '';
    const actual = initialDigits.value.get(index) ?? (toggled[index] ? '0' : '');
    if (actual !== expected) return false;
  }
  return commaAfter.value === props.question.commaAfterIndex;
});

watch(
  () => props.question.signature,
  () => {
    answer.value = '';
    commaAfter.value = null;
    for (const key of Object.keys(toggled)) delete toggled[Number(key)];
    focusInput(0);
  },
  { immediate: true },
);

function toggleTable(index: number) {
  if (props.disabled || initialDigits.value.has(index)) return;
  if (toggled[index]) {
    delete toggled[index];
  } else {
    toggled[index] = true;
  }
}

function toggleComma(index: number) {
  if (props.disabled || !commaEnabled.value) return;
  commaAfter.value = commaAfter.value === index ? null : index;
}

function resetTable() {
  for (const key of Object.keys(toggled)) delete toggled[Number(key)];
}

function submitDigital() {
  const parsed = parseItalianNumber(answer.value);
  if (parsed === null) return;
  const correct = Math.abs(parsed - props.question.answerValue) < 1e-9;
  emit('submit', correct);
}

function submitTable() {
  emit('submit', tableCorrect.value);
}
</script>

<template>
  <div class="flex w-full flex-col items-center gap-3">
    <div v-if="showScale" class="w-full">
      <EquivalenzeScale
        :units="question.units"
        :from-index="question.fromIndex"
        :to-index="question.toIndex"
        :disabled="disabled"
        :table-cells="tableCells"
        :table-disabled="disabled"
        :comma-enabled="commaEnabled"
        :comma-after="commaAfter"
        @toggle-cell="toggleTable"
        @toggle-comma="toggleComma"
      />
    </div>

    <div class="animate-pop font-display text-4xl font-bold text-slate-800 sm:text-5xl">
      {{ question.prompt }}
    </div>

    <div v-if="table" class="flex w-full max-w-md flex-col items-center gap-2">
      <p class="text-center text-xs font-semibold text-slate-500">
        <template v-if="commaEnabled">
          Aggiungi o togli gli zeri nei quadratini e clicca negli spazi tra loro per mettere la
          virgola.
        </template>
        <template v-else>
          Aggiungi o togli gli zeri cliccando nei quadratini sotto le marche.
        </template>
      </p>
      <div class="flex flex-wrap items-center justify-center gap-2">
        <GameButton variant="secondary" :disabled="disabled" @click="resetTable">
          Pulisci zeri
        </GameButton>
        <GameButton variant="primary" :disabled="disabled" @click="submitTable">
          Controlla
        </GameButton>
      </div>
    </div>

    <template v-if="digitalMode">
      <div class="flex w-full max-w-md items-center gap-2">
        <input
          :ref="(el) => bindInput(0, el)"
          v-model="answer"
          class="fun-input text-center"
          type="text"
          inputmode="none"
          placeholder="Inserisci il numero"
          @keyup.enter="submitDigital"
        />
        <GameButton variant="primary" :disabled="!answer.trim() || disabled" @click="submitDigital">
          Invio
        </GameButton>
      </div>
      <TouchKeyboard
        v-if="!disabled"
        v-model="answer"
        layout="numeric"
        :allow-comma="config.allowComma"
      />
    </template>

    <p v-else-if="!table" class="text-sm text-slate-500">
      Risolvi a mente: il tempo scorre!
    </p>
  </div>
</template>
