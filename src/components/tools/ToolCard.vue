<script setup lang="ts">
withDefaults(
  defineProps<{
    to: string;
    emoji: string;
    title: string;
    description?: string;
    color?: string;
    disabled?: boolean;
    disabledTo?: string;
    disabledLabel?: string;
  }>(),
  {
    description: '',
    color: 'from-brand-500 to-fun-pink',
    disabled: false,
    disabledTo: '/classi',
    disabledLabel: 'Crea classe',
  },
);
</script>

<template>
  <RouterLink
    :to="disabled ? disabledTo : to"
    class="group relative flex min-h-[5.25rem] items-center gap-3 overflow-visible rounded-3xl bg-white p-3 shadow-fun ring-1 ring-brand-100 transition duration-200 hover:-translate-y-0.5 hover:shadow-fun-lg"
    :class="disabled ? 'bg-slate-50 ring-slate-200' : ''"
    :aria-label="disabled ? `${title}: ${disabledLabel}` : title"
  >
    <div
      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl shadow-inner transition"
      :class="disabled ? 'from-slate-200 to-slate-300 grayscale' : color"
      aria-hidden="true"
    >
      {{ emoji }}
    </div>

    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <h2
          class="truncate font-display text-base font-bold leading-tight"
          :class="disabled ? 'text-slate-400' : 'text-slate-800'"
        >
          {{ title }}
        </h2>
        <span
          v-if="disabled"
          class="rounded-full bg-slate-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500"
        >
          Bloccato
        </span>
      </div>
      <p
        class="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug sm:text-sm"
        :class="disabled ? 'text-slate-400' : 'text-slate-500'"
      >
        {{ disabled ? 'Serve almeno una classe per iniziare.' : description }}
      </p>
    </div>

    <span
      class="text-xl transition group-hover:translate-x-0.5"
      :class="disabled ? 'text-slate-300' : 'text-brand-300'"
      aria-hidden="true"
    >
      ›
    </span>

    <div
      v-if="disabled"
      class="pointer-events-none absolute -top-2 left-1/2 z-20 -translate-x-1/2 -translate-y-full rounded-2xl bg-slate-900 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100"
      role="tooltip"
    >
      <span class="whitespace-nowrap">➕ {{ disabledLabel }}</span>
      <span class="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
    </div>
  </RouterLink>
</template>
