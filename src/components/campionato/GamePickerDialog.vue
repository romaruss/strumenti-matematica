<script setup lang="ts">
import type { TournamentGameDefinition } from '@/config/tournamentGames'
import ConfigPanel from '@/components/ui/ConfigPanel.vue'

defineProps<{
  open: boolean
  games: TournamentGameDefinition[]
  busy?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', gameKey: string): void
}>()
</script>

<template>
  <ConfigPanel :open="open" title="Scegli il gioco" max-width="max-w-2xl" @close="emit('close')">
    <p class="mb-4 text-sm text-slate-500">
      Scegli il gioco da usare adesso per questa partita del torneo.
    </p>
    <div v-if="games.length" class="grid gap-2 sm:grid-cols-2">
      <button
        v-for="game in games"
        :key="game.key"
        type="button"
        class="flex items-center gap-3 rounded-2xl border-2 border-slate-100 bg-white p-3 text-left transition hover:border-brand-200 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="busy"
        @click="emit('select', game.key)"
      >
        <span class="text-2xl">{{ game.emoji }}</span>
        <span class="min-w-0">
          <span class="block font-semibold text-slate-700">{{ game.title }}</span>
          <span class="block truncate text-sm text-slate-500">{{ game.description }}</span>
        </span>
      </button>
    </div>
    <p v-else class="rounded-xl bg-slate-50 p-4 text-slate-500">
      Nessun gioco disponibile per questa modalità.
    </p>
  </ConfigPanel>
</template>
