<script setup lang="ts">
import type { Subject } from '@shared/schema'
import { GRADE_OPTIONS, MENU_SUBJECTS } from '@/config/subjects'

const props = defineProps<{
  subject: Subject | ''
  grade: number | null
}>()

const emit = defineEmits<{
  'update:subject': [value: Subject | '']
  'update:grade': [value: number | null]
  clear: []
}>()

function onGrade(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:grade', value ? Number(value) : null)
}
</script>

<template>
  <div class="mb-4 space-y-2">
    <div
      class="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 py-0.5 lg:flex-wrap lg:overflow-visible"
    >
      <button
        type="button"
        class="app-chip"
        :class="{ 'app-chip--active': props.subject === '' }"
        @click="emit('update:subject', '')"
      >
        <span aria-hidden="true">🎲</span>
        Tutte
      </button>
      <button
        v-for="option in MENU_SUBJECTS"
        :key="option.value"
        type="button"
        class="app-chip"
        :class="{ 'app-chip--active': props.subject === option.value }"
        @click="emit('update:subject', option.value)"
      >
        <span aria-hidden="true">{{ option.emoji }}</span>
        {{ option.label }}
      </button>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <label class="relative">
        <span class="sr-only">Classe</span>
        <select
          :value="props.grade ?? ''"
          class="min-h-[2.5rem] appearance-none rounded-full border-2 border-brand-100 bg-white py-2 pl-4 pr-9 text-sm font-bold text-slate-600 shadow-sm outline-none transition hover:border-brand-200 focus:border-brand-500"
          @change="onGrade"
        >
          <option value="">Tutte le classi</option>
          <option v-for="grade in GRADE_OPTIONS" :key="grade" :value="grade">
            {{ grade }}ª classe
          </option>
        </select>
        <span
          class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
          aria-hidden="true"
        >
          ▾
        </span>
      </label>

      <button
        v-if="props.subject || props.grade !== null"
        type="button"
        class="min-h-[2.5rem] rounded-full bg-brand-50 px-4 py-2 text-sm font-bold text-brand-700 transition hover:bg-brand-100"
        @click="emit('clear')"
      >
        Azzera filtri
      </button>
    </div>
  </div>
</template>
