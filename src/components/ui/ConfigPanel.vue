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
      class="config-overlay fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-2 backdrop-blur-sm sm:p-4"
      @click.self="emit('close')"
    >
      <div
        class="config-modal w-full rounded-3xl bg-white p-3 shadow-fun-lg sm:rounded-4xl sm:p-6"
        :class="maxWidth"
      >
        <div class="config-head mb-2 flex items-center justify-between gap-3 sm:mb-4 sm:gap-4">
          <h2 class="config-title text-lg font-bold text-brand-700 sm:text-2xl">
            ⚙️ {{ title }}
          </h2>
          <button
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 transition hover:bg-brand-200 sm:h-9 sm:w-9"
            aria-label="Chiudi"
            @click="emit('close')"
          >
            ✖
          </button>
        </div>

        <div
          class="config-body max-h-[calc(100dvh-9rem)] overflow-y-auto pr-1 sm:max-h-[70vh]"
        >
          <slot />
        </div>

        <div class="config-footer mt-3 flex justify-center sm:mt-6">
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

@media (max-height: 620px) {
  .config-overlay {
    padding: 0.5rem;
  }

  .config-modal {
    border-radius: 1.25rem;
    padding: 0.75rem 1rem;
  }

  .config-head {
    margin-bottom: 0.4rem;
  }

  .config-title {
    font-size: 1.15rem;
    line-height: 1.3;
  }

  .config-body {
    max-height: calc(100dvh - 8.25rem);
  }

  .config-footer {
    margin-top: 0.5rem;
  }
}
</style>
