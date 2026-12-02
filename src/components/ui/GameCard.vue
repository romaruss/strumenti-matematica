<script setup lang="ts">
withDefaults(
  defineProps<{
    to: string
    emoji: string
    title: string
    description?: string
    color?: string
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
    <span class="mt-4 inline-flex items-center gap-1 font-display font-semibold text-brand-600">
      Gioca <span class="transition group-hover:translate-x-1">➜</span>
    </span>
  </RouterLink>
</template>
