<script setup lang="ts">
import { computed } from 'vue';
import SoundToggle from '@/components/ui/SoundToggle.vue';
import {
  QUANTITA_OCCHIO_MODES,
  QUANTITA_OCCHIO_OPTIONS,
  QUANTITA_OCCHIO_QUESTION_COUNTS,
  type QuantitaOcchioConfig,
} from '@/utils/gameConfig';

const config = defineModel<QuantitaOcchioConfig>({ required: true });

const gameMode = computed(() => config.value.mode !== 'free');
const selectedMode = computed(
  () =>
    QUANTITA_OCCHIO_MODES.find((mode) => mode.value === config.value.mode) ??
    QUANTITA_OCCHIO_MODES[0],
);
</script>

<template>
  <div class="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
    <div class="space-y-2.5 rounded-2xl bg-brand-50 p-3">
      <div>
        <p class="mb-1 text-xs font-bold uppercase tracking-wide text-slate-600">
          Quanti pallini mostrare
        </p>
        <div class="grid grid-cols-4 gap-1.5">
          <label
            v-for="count in QUANTITA_OCCHIO_OPTIONS"
            :key="count"
            class="flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-white px-1.5 py-1.5 ring-1 ring-brand-100"
          >
            <input
              v-model="config.dotCount"
              type="radio"
              name="quantita-pallini"
              class="accent-brand-600"
              :value="count"
            />
            <span class="text-sm font-bold text-slate-700">{{ count }}</span>
          </label>
        </div>
      </div>

      <div>
        <p class="mb-1 text-xs font-bold uppercase tracking-wide text-slate-600">
          Modalità di gioco
        </p>
        <div class="grid grid-cols-3 gap-1.5">
          <label
            v-for="mode in QUANTITA_OCCHIO_MODES"
            :key="mode.value"
            class="flex cursor-pointer flex-col items-center gap-0.5 rounded-xl bg-white px-1.5 py-1.5 text-center ring-1 ring-brand-100"
          >
            <input
              v-model="config.mode"
              type="radio"
              name="quantita-modalita"
              class="accent-brand-600"
              :value="mode.value"
            />
            <span class="text-[11px] font-semibold leading-tight text-slate-700">
              {{ mode.label }}
            </span>
          </label>
        </div>
        <p class="mt-1 text-[11px] leading-snug text-slate-500">
          {{ selectedMode.description }}
        </p>
      </div>
    </div>

    <div class="space-y-2 rounded-2xl bg-brand-50 p-3">
      <div v-if="gameMode" class="grid grid-cols-2 gap-x-2 gap-y-1.5">
        <div>
          <label
            for="quantita-estrazioni"
            class="mb-0.5 block text-[11px] font-bold text-slate-700"
          >
            Quante estrazioni
          </label>
          <select
            id="quantita-estrazioni"
            v-model.number="config.questionsCount"
            class="fun-input !rounded-xl !px-2.5 !py-1.5 !text-sm"
          >
            <option v-for="count in QUANTITA_OCCHIO_QUESTION_COUNTS" :key="count" :value="count">
              {{ count }}
            </option>
          </select>
        </div>
        <div>
          <label for="quantita-timer" class="block text-[11px] font-bold text-slate-700">
            {{ config.timerEnabled ? `Tempo: ${config.gameTimer}s` : 'Timer disattivato' }}
          </label>
          <input
            id="quantita-timer"
            v-model.number="config.gameTimer"
            type="range"
            min="5"
            max="60"
            class="mt-1 h-5 w-full accent-brand-600"
            :disabled="!config.timerEnabled"
          />
        </div>
        <label class="flex items-center gap-1.5 text-xs">
          <input v-model="config.timerEnabled" type="checkbox" class="fun-check" />
          <span class="font-semibold text-slate-700">Attiva il timer</span>
        </label>
        <div class="flex items-center">
          <SoundToggle v-model="config.enableSound" compact />
        </div>
      </div>

      <p v-else class="text-xs leading-snug text-slate-500">
        Trascina sul vuoto per selezionare o deselezionare un rettangolo, oppure tocca e trascina
        sui pallini per cambiarne il colore.
      </p>

      <label
        class="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-2.5 py-1.5 ring-1 ring-brand-100"
      >
        <input v-model="config.showSelectionCount" type="checkbox" class="fun-check" />
        <span class="text-xs font-semibold leading-snug text-slate-700">
          Mostra quanti pallini sono stati selezionati
        </span>
      </label>

      <p v-if="gameMode" class="text-[11px] leading-snug text-slate-500">
        <template v-if="config.mode === 'quantity'">
          Vengono estratti numeri da 1 a {{ config.dotCount }}: seleziona esattamente la quantità
          indicata.
        </template>
        <template v-else>
          Le operazioni usano numeri e risultati compresi tra 1 e {{ config.dotCount }}. La prima
          selezione resta evidenziata in ambra, la seconda in viola.
        </template>
      </p>
    </div>
  </div>
</template>
