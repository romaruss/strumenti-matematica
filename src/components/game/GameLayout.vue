<script setup lang="ts">
withDefaults(defineProps<{ title: string; emoji?: string; subtitle?: string }>(), {
  emoji: '🎮',
  subtitle: '',
})
</script>

<template>
  <section class="page-wrap">
    <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <span class="animate-float text-5xl" aria-hidden="true">{{ emoji }}</span>
        <div>
          <h1 class="text-3xl font-bold text-brand-700 sm:text-4xl">{{ title }}</h1>
          <p v-if="subtitle" class="text-slate-500">{{ subtitle }}</p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <slot name="actions" />
      </div>
    </header>

    <slot name="config" />

    <div class="rounded-4xl bg-white/80 p-5 shadow-fun ring-1 ring-brand-100 backdrop-blur sm:p-8">
      <slot />
    </div>

    <div class="mt-6 space-y-4">
      <slot name="timer" />
      <slot name="progress" />
      <slot name="controls" />
    </div>

    <slot name="results" />
  </section>
</template>
