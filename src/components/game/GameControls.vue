<script setup lang="ts">
import GameButton from '@/components/ui/GameButton.vue'

withDefaults(
  defineProps<{ started: boolean; finished?: boolean; restartLabel?: string }>(),
  { finished: false, restartLabel: '🔄 Ricomincia' },
)
defineEmits<{ (e: 'start'): void; (e: 'stop'): void; (e: 'restart'): void }>()
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3">
    <GameButton v-if="!started && !finished" variant="success" size="lg" @click="$emit('start')">
      ▶️ Inizia
    </GameButton>
    <GameButton v-if="started" variant="danger" size="lg" @click="$emit('stop')">
      ⏹️ Stop
    </GameButton>
    <GameButton v-if="finished" variant="secondary" size="lg" @click="$emit('restart')">
      {{ restartLabel }}
    </GameButton>
    <slot />
  </div>
</template>
