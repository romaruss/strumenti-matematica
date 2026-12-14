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
    class="flex items-start gap-3 rounded-2xl bg-brand-50/80 p-4 ring-1 ring-brand-100"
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
        🔀 Ordine diverso per i due giocatori
      </span>
      <span class="block text-sm text-slate-500">
        Le domande restano le stesse, ma vengono mescolate in ordine diverso per ciascuno.
      </span>
    </span>
  </label>
</template>
