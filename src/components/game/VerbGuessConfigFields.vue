<script setup lang="ts">
import VerbConfigFields from '@/components/game/VerbConfigFields.vue'
import {
  VERB_GUESS_FIELDS,
  type VerbGuessConfig,
  type VerbGuessField,
} from '@/utils/generateVerb'

withDefaults(defineProps<{ hideChallenge?: boolean }>(), { hideChallenge: false })

const config = defineModel<VerbGuessConfig>({ required: true })

function toggleGuessField(field: VerbGuessField, event: Event) {
  const checked = (event.target as HTMLInputElement).checked
  const next = new Set(config.value.guessFields)

  if (checked) next.add(field)
  else next.delete(field)

  if (field === 'tense' && checked) next.add('mode')
  if (field === 'mode' && !checked) next.delete('tense')

  config.value.guessFields = VERB_GUESS_FIELDS.map((item) => item.id).filter((id) =>
    next.has(id),
  )
}
</script>

<template>
  <div class="space-y-5">
    <VerbConfigFields :model-value="config" :hide-challenge="hideChallenge" />

    <div class="rounded-2xl bg-fun-purple/10 p-4">
      <p class="mb-1 font-display text-lg font-bold text-brand-700">
        Caratteristiche da indovinare
      </p>
      <p class="mb-3 text-sm text-slate-500">
        Scegli quali caratteristiche della forma verbale proporre al giocatore. Il tempo
        richiede anche il modo.
      </p>
      <div class="grid gap-2 sm:grid-cols-2">
        <label
          v-for="field in VERB_GUESS_FIELDS"
          :key="field.id"
          class="flex cursor-pointer items-center gap-2 rounded-xl bg-white px-3 py-2"
        >
          <input
            type="checkbox"
            class="fun-check"
            :checked="config.guessFields.includes(field.id)"
            @change="toggleGuessField(field.id, $event)"
          />
          <span class="font-semibold text-slate-700">{{ field.label }}</span>
        </label>
      </div>
    </div>
  </div>
</template>
