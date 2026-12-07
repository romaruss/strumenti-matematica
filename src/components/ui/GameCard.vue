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
    class="group relative block overflow-hidden rounded-4xl bg-white p-6 shadow-fun ring-1 ring-brand-100 transition duration-200 hover:-translate-y-1 hover:shadow-fun-lg"
  >
    <div
      class="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br text-4xl shadow-inner"
      :class="color"
    >
      <span>{{ emoji }}</span>
    </div>
    <h2 class="text-2xl font-bold text-slate-800">{{ title }}</h2>
    <p class="mt-1 text-slate-500">{{ description }}</p>
    <div class="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
      <span class="rounded-full bg-brand-50 px-2.5 py-1 text-brand-700">
        {{ subjectLabel(subject) }}
      </span>
      <span class="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
        {{ gradeLabel(grade) }}
      </span>
    </div>
    <span class="mt-4 inline-flex items-center gap-1 font-display font-semibold text-brand-600">
      Gioca <span class="transition group-hover:translate-x-1">➜</span>
    </span>
  </RouterLink>
</template>
