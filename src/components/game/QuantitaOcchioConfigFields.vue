<script setup lang="ts">
import { QUANTITA_OCCHIO_OPTIONS, type QuantitaOcchioConfig } from '@/utils/gameConfig';

const config = defineModel<QuantitaOcchioConfig>({ required: true });
</script>

<template>
  <div class="space-y-4">
    <div>
      <p class="mb-2 font-semibold text-slate-700">Quanti pallini mostrare</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label
          v-for="count in QUANTITA_OCCHIO_OPTIONS"
          :key="count"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2"
        >
          <input
            v-model="config.dotCount"
            type="radio"
            name="quantita-pallini"
            class="accent-brand-600"
            :value="count"
          />
          <span class="font-semibold text-slate-700">{{ count }}</span>
        </label>
      </div>
    </div>
    <p class="text-sm text-slate-500">
      Trascina sul vuoto per selezionare un rettangolo, oppure tocca e trascina sui pallini per
      cambiarne il colore.
    </p>
  </div>
</template>
