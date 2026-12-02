<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import GameButton from './GameButton.vue'

const props = withDefaults(
  defineProps<{ open: boolean; title?: string; maxWidth?: string }>(),
  { title: 'Configurazione', maxWidth: 'max-w-3xl' },
)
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
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      @click.self="emit('close')"
    >
      <div class="w-full rounded-4xl bg-white p-6 shadow-fun-lg" :class="maxWidth">
        <div class="mb-4 flex items-center justify-between gap-4">
          <h2 class="text-2xl font-bold text-brand-700">⚙️ {{ title }}</h2>
          <button
            class="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition hover:bg-brand-200"
            aria-label="Chiudi"
            @click="emit('close')"
          >
            ✖
          </button>
        </div>

        <div class="max-h-[70vh] overflow-y-auto pr-1">
          <slot />
        </div>

        <div class="mt-6 flex justify-center">
          <slot name="footer">
            <GameButton variant="primary" @click="emit('close')">Chiudi</GameButton>
          </slot>
        </div>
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
