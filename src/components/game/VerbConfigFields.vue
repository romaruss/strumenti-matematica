<script setup lang="ts">
import ChallengeToggle from '@/components/game/ChallengeToggle.vue'
import DuelOrderToggle from '@/components/game/DuelOrderToggle.vue'
import SoundToggle from '@/components/ui/SoundToggle.vue'
import {
  VERB_CONJUGATIONS,
  VERB_MODES,
  VERB_PERSONS,
  type VerbGameConfig,
} from '@/utils/generateVerb'

withDefaults(defineProps<{ hideChallenge?: boolean }>(), { hideChallenge: false })

const config = defineModel<VerbGameConfig>({ required: true })

const orderedPersons = VERB_PERSONS.filter((person) => person.id < 3).flatMap((person) => {
  const plural = VERB_PERSONS.find((candidate) => candidate.id === person.id + 3)
  return plural ? [plural, person] : [person]
})
</script>

<template>
  <div class="space-y-5">
    <div>
      <p class="mb-2 font-display text-lg font-bold text-brand-700">Modi</p>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          v-for="mode in VERB_MODES"
          :key="mode.id"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2"
        >
          <input v-model="config.modes" type="checkbox" :value="mode.id" class="fun-check" />
          <span class="font-semibold text-slate-700">{{ mode.label }}</span>
        </label>
      </div>
    </div>

    <div>
      <p class="mb-2 font-display text-lg font-bold text-brand-700">Tempi</p>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-fun-amber/10 px-3 py-2"
        >
          <input v-model="config.simpleTenses" type="checkbox" class="fun-check" />
          <span class="font-semibold text-slate-700">Tempi semplici</span>
        </label>
        <label
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-fun-amber/10 px-3 py-2"
        >
          <input v-model="config.compoundTenses" type="checkbox" class="fun-check" />
          <span class="font-semibold text-slate-700">Tempi composti</span>
        </label>
      </div>
    </div>

    <div>
      <p class="mb-2 font-display text-lg font-bold text-brand-700">Persone</p>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          v-for="person in orderedPersons"
          :key="person.id"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2"
        >
          <input v-model="config.persons" type="checkbox" :value="person.id" class="fun-check" />
          <span class="font-semibold text-slate-700">
            {{ person.shortLabel }}
            <span class="font-normal text-slate-400">({{ person.pronoun }})</span>
          </span>
        </label>
      </div>
    </div>

    <div>
      <p class="mb-2 font-display text-lg font-bold text-brand-700">Coniugazioni</p>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          v-for="conjugation in VERB_CONJUGATIONS"
          :key="conjugation.id"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-brand-50 px-3 py-2"
        >
          <input
            v-model="config.conjugations"
            type="checkbox"
            :value="conjugation.id"
            class="fun-check"
          />
          <span class="font-semibold text-slate-700">{{ conjugation.label }}</span>
        </label>
      </div>
    </div>

    <div class="grid gap-4 rounded-2xl bg-fun-amber/10 p-4 sm:grid-cols-2">
      <div>
        <label class="mb-1 block font-semibold text-slate-700">Numero di domande</label>
        <select v-model.number="config.questionCount" class="fun-input">
          <option v-for="count in [5, 10, 15, 20]" :key="count" :value="count">
            {{ count }}
          </option>
        </select>
      </div>
      <div>
        <label class="mb-1 block font-semibold text-slate-700">
          Tempo per domanda: {{ config.gameTimer }}s
        </label>
        <input
          v-model.number="config.gameTimer"
          type="range"
          min="5"
          max="30"
          class="w-full accent-brand-600"
        />
      </div>
      <div class="flex items-center sm:col-span-2">
        <SoundToggle v-model="config.enableSound" />
      </div>
    </div>

    <template v-if="!hideChallenge">
      <ChallengeToggle v-model="config.challenge" />
      <DuelOrderToggle v-if="config.challenge" v-model="config.differentOrder" />
    </template>
  </div>
</template>
