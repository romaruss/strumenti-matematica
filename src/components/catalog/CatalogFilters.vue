<script setup lang="ts">
import type { Subject } from '@shared/schema'
import { GRADE_OPTIONS, SUBJECTS } from '@/config/subjects'

const props = defineProps<{
  subject: Subject | ''
  grade: number | null
}>()

const emit = defineEmits<{
  'update:subject': [value: Subject | '']
  'update:grade': [value: number | null]
  clear: []
}>()

function onSubject(event: Event) {
  emit('update:subject', (event.target as HTMLSelectElement).value as Subject | '')
}

function onGrade(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:grade', value ? Number(value) : null)
}
</script>

<template>
  <div class="mb-6 rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100">
    <div class="flex flex-wrap items-end gap-3">
      <label class="min-w-44 flex-1">
        <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
          Materia
        </span>
        <select
          :value="props.subject"
          class="w-full rounded-2xl border-2 border-brand-200 bg-white px-3 py-2.5 font-bold text-slate-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          @change="onSubject"
        >
          <option value="">Tutte le materie</option>
          <option v-for="option in SUBJECTS" :key="option.value" :value="option.value">
            {{ option.emoji }} {{ option.label }}
          </option>
        </select>
      </label>

      <label class="min-w-36">
        <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
          Classe
        </span>
        <select
          :value="props.grade ?? ''"
          class="w-full rounded-2xl border-2 border-brand-200 bg-white px-3 py-2.5 font-bold text-slate-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          @change="onGrade"
        >
          <option value="">Tutte le classi</option>
          <option v-for="grade in GRADE_OPTIONS" :key="grade" :value="grade">
            {{ grade }}ª classe
          </option>
        </select>
      </label>

      <button
        v-if="props.subject || props.grade !== null"
        type="button"
        class="rounded-2xl bg-brand-50 px-4 py-2.5 font-display font-semibold text-brand-700 transition hover:bg-brand-100"
        @click="emit('clear')"
      >
        ✕ Azzera filtri
      </button>
    </div>
  </div>
</template>
