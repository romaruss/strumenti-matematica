<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

withDefaults(defineProps<{ modelValue?: boolean }>(), { modelValue: false })
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()

const route = useRoute()
const tournamentMatch = computed(() => typeof route.query.campionato === 'string')

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <label
    class="flex items-start gap-3 rounded-2xl bg-fun-purple/10 p-4 ring-1 ring-fun-purple/20"
    :class="tournamentMatch ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'"
  >
    <input
      type="checkbox"
      class="fun-check mt-1"
      :checked="modelValue"
      :disabled="tournamentMatch"
      @change="onChange"
    />
    <span>
      <span class="block font-display text-lg font-bold text-brand-700">
        ⚔️ Modalità Sfida
      </span>
      <span class="block text-sm text-slate-500">
        {{
          tournamentMatch
            ? 'Modalità impostata dal campionato.'
            : 'Due giocatori, stesse domande, tempi e punteggi indipendenti.'
        }}
      </span>
    </span>
  </label>
</template>
