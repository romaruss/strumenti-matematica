<script setup lang="ts">
withDefaults(defineProps<{ modelValue?: boolean }>(), { modelValue: false })
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <label
    class="flex cursor-pointer items-start gap-3 rounded-2xl bg-fun-purple/10 p-4 ring-1 ring-fun-purple/20"
  >
    <input
      type="checkbox"
      class="fun-check mt-1"
      :checked="modelValue"
      @change="onChange"
    />
    <span>
      <span class="block font-display text-lg font-bold text-brand-700">
        ⚔️ Modalità Sfida
      </span>
      <span class="block text-sm text-slate-500">
        Due giocatori, stesse domande, tempi e punteggi indipendenti.
      </span>
    </span>
  </label>
</template>
