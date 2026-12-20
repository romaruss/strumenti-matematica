<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'

const props = withDefaults(defineProps<{ open: boolean; title?: string; wide?: boolean }>(), {
  title: 'Risultati',
  wide: false,
})

const emit = defineEmits<{ (e: 'close'): void }>()

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="fade">
    <div
      v-if="open"
      class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <div
        class="max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white p-4 shadow-fun-lg sm:p-6"
        :class="wide ? 'max-w-5xl' : 'max-w-4xl'"
      >
        <header class="mb-4 flex items-center justify-between gap-4">
          <h2 class="font-display text-2xl font-bold text-brand-700">📊 {{ title }}</h2>
          <button
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition hover:bg-brand-200"
            aria-label="Chiudi risultati"
            @click="emit('close')"
          >
            ✖
          </button>
        </header>
        <slot />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
