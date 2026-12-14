<script setup lang="ts">
import ChallengeToggle from '@/components/game/ChallengeToggle.vue'
import DuelOrderToggle from '@/components/game/DuelOrderToggle.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import type { SommeConfig } from '@/utils/gameConfig'

withDefaults(defineProps<{ hideChallenge?: boolean }>(), { hideChallenge: false })

const config = defineModel<SommeConfig>({ required: true })
</script>

<template>
  <div class="space-y-4">
    <div class="grid gap-2 sm:grid-cols-2">
      <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
        <input v-model="config.amici" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Amici del 10</span>
      </label>
      <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
        <input v-model="config.entroDieci" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">A memoria entro il 10</span>
      </label>
      <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
        <input v-model="config.uguali" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">Numeri uguali</span>
      </label>
      <label class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2">
        <input v-model="config.finoVenti" type="checkbox" class="fun-check" />
        <span class="font-semibold text-slate-700">A memoria fino a 20</span>
      </label>
    </div>
    <div>
      <label class="mb-1 block font-semibold text-slate-700">
        Tempo per operazione: {{ config.gameTimer }}s
      </label>
      <input
        v-model.number="config.gameTimer"
        type="range"
        min="5"
        max="30"
        class="w-full accent-brand-600"
      />
    </div>
    <SoundToggle v-model="config.enableSound" />
    <template v-if="!hideChallenge">
      <ChallengeToggle v-model="config.challenge" />
      <DuelOrderToggle v-if="config.challenge" v-model="config.differentOrder" />
      <p v-if="config.challenge" class="text-sm text-slate-500">
        In modalità Sfida ogni giocatore ha la sua tastiera e il suo tempo.
      </p>
    </template>
  </div>
</template>
