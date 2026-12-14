<script setup lang="ts">
import ChallengeToggle from '@/components/game/ChallengeToggle.vue'
import DuelOrderToggle from '@/components/game/DuelOrderToggle.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import { TABLE_OPTIONS, type TabellineConfig } from '@/utils/gameConfig'

withDefaults(defineProps<{ hideChallenge?: boolean }>(), { hideChallenge: false })

const config = defineModel<TabellineConfig>({ required: true })
</script>

<template>
  <div class="space-y-4">
    <div>
      <p class="mb-2 font-semibold text-slate-700">Tabelline da allenare</p>
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label
          v-for="table in TABLE_OPTIONS"
          :key="table"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2"
        >
          <input v-model="config.tables" type="checkbox" class="fun-check" :value="table" />
          <span class="font-semibold text-slate-700">del {{ table }}</span>
        </label>
      </div>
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
