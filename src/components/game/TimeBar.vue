<script setup lang="ts">
withDefaults(defineProps<{ progress: number; variant?: 'green' | 'blue' | 'pink' | 'amber' }>(), {
  variant: 'green',
})
</script>

<template>
  <div class="h-5 w-full overflow-hidden rounded-full bg-slate-200/70">
    <div
      class="h-full rounded-full transition-[width] duration-100 ease-linear"
      :class="{
        'bg-gradient-to-r from-fun-green to-fun-teal': variant === 'green',
        'bg-gradient-to-r from-fun-blue to-brand-400': variant === 'blue',
        'bg-gradient-to-r from-fun-pink to-fun-purple': variant === 'pink',
        'bg-gradient-to-r from-fun-amber to-fun-orange': variant === 'amber',
      }"
      :style="{ width: Math.max(0, Math.min(100, progress)) + '%' }"
    />
  </div>
</template>
