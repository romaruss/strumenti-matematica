<script setup lang="ts">
withDefaults(defineProps<{ modelValue: boolean; compact?: boolean }>(), { compact: false })
const emit = defineEmits<{ (e: 'update:modelValue', value: boolean): void }>()

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <label
    class="inline-flex cursor-pointer items-center rounded-2xl bg-white shadow-sm ring-1 ring-brand-100 transition hover:ring-brand-300"
    :class="compact ? 'gap-1 px-1.5 py-1 text-xs' : 'gap-3 px-4 py-2.5'"
  >
    <span v-if="!compact" class="text-xl">🔔</span>
    <span class="font-semibold text-slate-700">Suono</span>
    <input type="checkbox" class="peer sr-only" :checked="modelValue" @change="onChange" />
    <span
      class="relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-fun-green after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
    ></span>
  </label>
</template>
