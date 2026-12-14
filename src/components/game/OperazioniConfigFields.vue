<script setup lang="ts">
import { watch } from 'vue'
import ChallengeToggle from '@/components/game/ChallengeToggle.vue'
import DuelOrderToggle from '@/components/game/DuelOrderToggle.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import {
  OPERAZIONI_OPTIONS,
  OPERAZIONI_SECTIONS,
  operazioniChildDisabled,
  type OperazioniConfig,
} from '@/utils/gameConfig'

withDefaults(defineProps<{ hideChallenge?: boolean }>(), { hideChallenge: false })

const config = defineModel<OperazioniConfig>({ required: true })

watch(
  () => config.value.selectedOptions.Addizioni.slice(),
  (value) => {
    if (value.includes('Add100')) return
    const filtered = value.filter(
      (option) =>
        !['FirstAddendTens', 'SecondAddendTens', 'ThreeAddends', 'ThirdAddendTens'].includes(
          option,
        ),
    )
    if (filtered.length !== value.length) {
      config.value.selectedOptions.Addizioni = filtered
    }
  },
)
</script>

<template>
  <div class="space-y-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <div v-for="key in OPERAZIONI_SECTIONS" :key="key" class="rounded-2xl bg-brand-50 p-4">
        <label class="mb-2 flex items-center gap-2">
          <input v-model="config.sectionEnabled[key]" type="checkbox" class="fun-check" />
          <h4 class="font-display text-lg font-bold text-brand-700">{{ key }}</h4>
        </label>
        <label
          v-for="option in OPERAZIONI_OPTIONS[key]"
          :key="option.name"
          class="ml-6 flex cursor-pointer items-center gap-2 py-1"
        >
          <input
            v-model="config.selectedOptions[key]"
            type="checkbox"
            class="fun-check"
            :value="option.name"
            :disabled="operazioniChildDisabled(config, key, option.name)"
          />
          <span
            class="text-slate-600"
            :class="{ 'opacity-40': operazioniChildDisabled(config, key, option.name) }"
          >
            {{ option.label }}
          </span>
        </label>
      </div>
    </div>

    <div class="grid gap-4 rounded-2xl bg-fun-amber/10 p-4 sm:grid-cols-2">
      <div>
        <label class="mb-1 block font-semibold text-slate-700">Quante operazioni</label>
        <select v-model.number="config.operationsCount" class="fun-input">
          <option v-for="n in [5, 10, 15, 20]" :key="n" :value="n">{{ n }}</option>
        </select>
      </div>
      <div>
        <label class="mb-1 block font-semibold text-slate-700">
          Tempo per operazione: {{ config.gameTimer }}s
        </label>
        <input
          v-model.number="config.gameTimer"
          type="range"
          min="1"
          max="30"
          class="w-full accent-brand-600"
        />
      </div>
      <label class="flex items-center gap-2">
        <input v-model="config.digitalAnswer" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Risposta digitale</span>
      </label>
      <div class="flex items-center">
        <SoundToggle v-model="config.enableSound" />
      </div>
    </div>

    <div v-if="!hideChallenge" class="space-y-2">
      <ChallengeToggle v-model="config.challenge" />
      <DuelOrderToggle v-if="config.challenge" v-model="config.differentOrder" />
      <p v-if="config.challenge" class="mt-2 text-sm text-slate-500">
        In modalità Sfida la risposta digitale è sempre attiva per entrambi i giocatori.
      </p>
      <p v-else-if="!config.digitalAnswer" class="mt-2 text-sm text-slate-500">
        Attiva “Risposta digitale” per feedback immediato e punteggio.
      </p>
    </div>
  </div>
</template>
