<script setup lang="ts">
withDefaults(defineProps<{ statuses: string[]; shape?: 'dot' | 'square' }>(), {
  shape: 'dot',
})
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-2">
    <span
      v-for="(status, index) in statuses"
      :key="index"
      class="progress-mark"
      :class="[status, shape]"
    />
  </div>
</template>

<style scoped>
.progress-mark {
  width: 1.15rem;
  height: 1.15rem;
  display: inline-block;
  transition: all 0.2s ease;
}
.progress-mark.dot {
  border-radius: 9999px;
}
.progress-mark.square {
  border-radius: 0.4rem;
}
.progress-mark.pending {
  background: #c7d2fe;
}
.progress-mark.active {
  background: #3b82f6;
  animation: mark-pulse 1s ease-in-out infinite;
}
.progress-mark.correct {
  background: #34d399;
}
.progress-mark.incorrect {
  background: #f87171;
}
.progress-mark.incomplete {
  background: #fbbf24;
}

@keyframes mark-pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.25);
  }
}
</style>
