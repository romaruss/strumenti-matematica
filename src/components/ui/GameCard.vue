<script setup lang="ts">
import type { Subject } from '@shared/schema'
import { gradeLabel, subjectLabel } from '@/config/subjects'

withDefaults(
  defineProps<{
    to: string
    emoji: string
    title: string
    description?: string
    color?: string
    subject: Subject
    grade: [number, ...number[]]
  }>(),
  { description: '', color: 'from-brand-500 to-fun-pink' },
)
</script>

<template>
  <RouterLink
    :to="to"
    class="group relative flex min-h-[8.5rem] flex-col overflow-hidden rounded-3xl bg-white p-3 shadow-fun ring-1 ring-brand-100 transition duration-200 hover:-translate-y-1 hover:shadow-fun-lg sm:min-h-[9.5rem] sm:p-4"
  >
    <div class="flex items-start justify-between gap-2">
      <div
        class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-inner sm:h-14 sm:w-14 sm:text-3xl"
        :class="color"
      >
        <span aria-hidden="true">{{ emoji }}</span>
      </div>
    </div>

    <h2
      class="mt-2 line-clamp-2 font-display text-base font-bold leading-tight text-slate-800 sm:text-lg"
    >
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="mt-1 hidden line-clamp-2 text-sm leading-snug text-slate-500 sm:block"
    >
      {{ description }}
    </p>

    <div class="mt-auto flex flex-wrap gap-1 pt-2 text-[10px] font-semibold sm:text-xs">
      <span class="rounded-full bg-brand-50 px-2 py-0.5 text-brand-700">
        {{ subjectLabel(subject) }}
      </span>
      <span class="hidden rounded-full bg-slate-100 px-2 py-0.5 text-slate-500 sm:inline">
        {{ gradeLabel(grade) }}
      </span>
    </div>
  </RouterLink>
</template>
