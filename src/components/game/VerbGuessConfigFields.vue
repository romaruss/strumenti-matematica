<script setup lang="ts">
import VerbConfigFields from '@/components/game/VerbConfigFields.vue'
import { VERB_GUESS_FIELDS, type VerbGuessConfig } from '@/utils/generateVerb'

const config = defineModel<VerbGuessConfig>({ required: true })
</script>

<template>
  <div class="space-y-5">
    <VerbConfigFields :model-value="config" />

    <div class="rounded-2xl bg-fun-purple/10 p-4">
      <p class="mb-1 font-display text-lg font-bold text-brand-700">
        Caratteristiche da indovinare
      </p>
      <p class="mb-3 text-sm text-slate-500">
        Scegli quali caratteristiche della forma verbale proporre al giocatore.
      </p>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          v-for="field in VERB_GUESS_FIELDS"
          :key="field.id"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2"
        >
          <input
            v-model="config.guessFields"
            type="checkbox"
            :value="field.id"
            class="fun-check"
          />
          <span class="font-semibold text-slate-700">{{ field.label }}</span>
        </label>
      </div>
    </div>
  </div>
</template>
