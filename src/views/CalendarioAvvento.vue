<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useGameFocus } from '@/composables/useGameFocus'

const { setFocused } = useGameFocus()
const gameUrl = `${import.meta.env.BASE_URL}giochi/calendario-avvento.html`
const gameHtml = ref('')
const loading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    const response = await fetch(gameUrl)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const html = await response.text()
    const baseUrl = new URL(`${import.meta.env.BASE_URL}giochi/`, window.location.href).href
    gameHtml.value = html.replace('<head>', `<head><base href="${baseUrl}">`)
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : String(error)
  } finally {
    loading.value = false
  }
})

setFocused(true)
</script>

<template>
  <div class="flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#dbeafe]">
    <div
      class="flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#6b4423]/30 bg-white/85 px-3 py-1.5 backdrop-blur"
    >
      <RouterLink
        to="/"
        class="rounded-xl border-2 border-[#6b4423] bg-white px-3 py-1 text-sm font-bold text-[#6b4423] shadow-sm transition hover:bg-amber-50"
      >
        ← Torna ai giochi
      </RouterLink>
      <div class="flex min-w-0 items-center gap-2">
        <span class="truncate text-xs font-bold text-[#6b4423] sm:text-sm">
          🎄 Il Villaggio dei Saperi · Calendario dell'Avvento
        </span>
        <a
          :href="gameUrl"
          target="_blank"
          rel="noopener"
          class="hidden shrink-0 rounded-lg border border-[#6b4423]/40 px-2 py-0.5 text-[11px] font-bold text-[#6b4423] hover:bg-amber-50 sm:inline"
        >
          Apri in nuova scheda ↗
        </a>
      </div>
    </div>
    <div
      v-if="loading"
      class="flex min-h-0 flex-1 items-center justify-center bg-[#dbeafe] text-lg font-bold text-[#6b4423]"
    >
      Caricamento del calendario…
    </div>
    <div
      v-else-if="loadError"
      class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-[#dbeafe] px-6 text-center text-[#6b4423]"
    >
      <p class="text-lg font-bold">Impossibile caricare il calendario.</p>
      <p class="text-sm">{{ loadError }}</p>
      <a
        :href="gameUrl"
        target="_blank"
        rel="noopener"
        class="rounded-xl border-2 border-[#6b4423] bg-white px-3 py-1.5 text-sm font-bold shadow-sm transition hover:bg-amber-50"
      >
        Apri il calendario in una nuova scheda ↗
      </a>
    </div>
    <iframe
      v-else
      :srcdoc="gameHtml"
      title="Il Villaggio dei Saperi – Calendario dell'Avvento"
      class="min-h-0 w-full flex-1 border-0"
      allow="fullscreen"
    />
  </div>
</template>
