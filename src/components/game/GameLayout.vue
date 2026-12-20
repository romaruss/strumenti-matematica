<script setup lang="ts">
import { computed } from 'vue'
import TournamentMatchBar from '@/components/game/TournamentMatchBar.vue'
import { isGameFocused } from '@/composables/useGameFocus'

const props = withDefaults(
  defineProps<{ title: string; emoji?: string; subtitle?: string; fit?: boolean }>(),
  {
    emoji: '🎮',
    subtitle: '',
    fit: false,
  },
)

const compact = computed(() => isGameFocused.value || props.fit)
</script>

<template>
  <section
    :class="
      isGameFocused
        ? 'mx-auto flex h-full max-w-none flex-col px-1 py-1'
        : fit
          ? 'mx-auto flex h-full w-full max-w-[1500px] flex-col px-3 py-3 sm:px-5'
          : 'page-wrap'
    "
  >
    <TournamentMatchBar />

    <header
      class="flex flex-wrap items-center justify-between"
      :class="isGameFocused ? 'mb-1 gap-2' : fit ? 'mb-2 gap-2' : 'mb-6 gap-4'"
    >
      <div class="flex items-center gap-3">
        <span
          class="animate-float"
          :class="isGameFocused ? 'text-2xl' : fit ? 'text-3xl' : 'text-5xl'"
          aria-hidden="true"
        >
          {{ emoji }}
        </span>
        <div>
          <h1
            class="font-bold text-brand-700"
            :class="
              isGameFocused
                ? 'text-xl sm:text-2xl'
                : fit
                  ? 'text-2xl sm:text-3xl'
                  : 'text-3xl sm:text-4xl'
            "
          >
            {{ title }}
          </h1>
          <p v-if="subtitle && !isGameFocused && !fit" class="text-slate-500">{{ subtitle }}</p>
        </div>
      </div>
      <div v-if="!isGameFocused" class="flex items-center gap-3">
        <slot name="actions" />
      </div>
    </header>

    <slot name="config" />

    <div
      class="bg-white/80 shadow-fun ring-1 ring-brand-100 backdrop-blur"
      :class="
        compact
          ? 'flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl p-2 sm:p-3'
          : 'rounded-4xl p-5 sm:p-8'
      "
    >
      <slot />
    </div>

    <div :class="isGameFocused ? 'mt-1 space-y-1' : fit ? 'mt-2 space-y-2' : 'mt-6 space-y-4'">
      <slot name="timer" />
      <slot name="progress" />
      <slot name="controls" />
    </div>

    <slot name="results" />
  </section>
</template>
