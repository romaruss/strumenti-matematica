<script setup lang="ts">
import { computed } from 'vue'
import ChallengeToggle from '@/components/game/ChallengeToggle.vue'
import DuelOrderToggle from '@/components/game/DuelOrderToggle.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import type { ArmadioConfig } from '@/utils/gameConfig'

const props = withDefaults(defineProps<{ hideChallenge?: boolean }>(), {
  hideChallenge: false,
})

const config = defineModel<ArmadioConfig>({ required: true })

const digitalMode = computed(
  () => config.value.digitalAnswer || (!props.hideChallenge && config.value.challenge),
)
</script>

<template>
  <div class="space-y-4">
    <div>
      <label class="mb-1 block font-semibold text-slate-700">Quanti pallini estrarre</label>
      <select v-model.number="config.dotCount" class="fun-input">
        <option :value="5">5</option>
        <option :value="10">10</option>
        <option :value="15">15</option>
      </select>
    </div>
    <div>
      <label class="mb-1 block font-semibold text-slate-700">
        {{ digitalMode ? 'Tempo per risposta' : 'Tempo tra le estrazioni' }}:
        {{ config.gameTimer }}s
      </label>
      <input
        v-model.number="config.gameTimer"
        type="range"
        min="1"
        max="10"
        class="w-full accent-brand-600"
      />
    </div>
    <SoundToggle v-model="config.enableSound" />
    <label class="flex items-center gap-2">
      <input
        v-model="config.digitalAnswer"
        type="checkbox"
        class="fun-check"
        :disabled="!hideChallenge && config.challenge"
      />
      <span class="font-semibold text-slate-700">Risposta digitale</span>
    </label>
    <template v-if="!hideChallenge">
      <ChallengeToggle v-model="config.challenge" />
      <DuelOrderToggle v-if="config.challenge" v-model="config.differentOrder" />
      <p v-if="config.challenge" class="text-sm text-slate-500">
        In modalità Sfida la risposta digitale è sempre attiva per entrambi i giocatori.
      </p>
      <p v-else-if="!config.digitalAnswer" class="text-sm text-slate-500">
        Attiva “Risposta digitale” per inserire il numero del pallino rosso e ottenere un
        punteggio.
      </p>
    </template>
  </div>
</template>
