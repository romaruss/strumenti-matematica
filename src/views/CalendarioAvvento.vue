<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { CALENDAR_GAMES } from '@/config/calendarGames'
import { gradeLabel, subjectLabel } from '@/config/subjects'
import { useGameFocus } from '@/composables/useGameFocus'

const route = useRoute()
const { setFocused } = useGameFocus()
const gameUrl = `${import.meta.env.BASE_URL}giochi/calendario-avvento.html`
const rawHtml = ref('')
const loading = ref(true)
const loadError = ref('')

const selectedDay = computed(() => {
  const day = Number(route.query.giorno)
  if (!Number.isInteger(day)) return null
  return CALENDAR_GAMES.find((game) => game.day === day) ?? null
})

const gameHtml = computed(() => {
  if (!rawHtml.value) return ''

  const baseUrl = new URL(`${import.meta.env.BASE_URL}giochi/`, window.location.href).href
  let html = rawHtml.value.replace('<head>', `<head><base href="${baseUrl}">`)

  if (selectedDay.value) {
    const scriptEnd = '</' + 'script>'
    const openDayScript = `<script>window.addEventListener('load',function(){setTimeout(function(){try{window.openDayModal(${selectedDay.value.day})}catch(e){}},150)})${scriptEnd}`
    html = html.replace('</body>', `${openDayScript}</body>`)
  }

  return html
})

const pageTitle = computed(() =>
  selectedDay.value
    ? `${selectedDay.value.emoji} ${selectedDay.value.title}`
    : "🎄 Il Villaggio dei Saperi · Calendario dell'Avvento",
)

const pageSubtitle = computed(() =>
  selectedDay.value
    ? `${subjectLabel(selectedDay.value.subject)} · ${gradeLabel(selectedDay.value.grade)}`
    : '24 giochi e sfide natalizie',
)

const newTabUrl = computed(() =>
  selectedDay.value ? `${gameUrl}?giorno=${selectedDay.value.day}` : gameUrl,
)

const iframeTitle = computed(() =>
  selectedDay.value
    ? `${selectedDay.value.title} – Calendario dell'Avvento`
    : "Il Villaggio dei Saperi – Calendario dell'Avvento",
)

onMounted(async () => {
  try {
    const response = await fetch(gameUrl)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    rawHtml.value = await response.text()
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
        class="shrink-0 rounded-xl border-2 border-[#6b4423] bg-white px-3 py-1 text-sm font-bold text-[#6b4423] shadow-sm transition hover:bg-amber-50"
      >
        ← Torna ai giochi
      </RouterLink>
      <div class="flex min-w-0 items-center gap-2">
        <div class="min-w-0">
          <span class="block truncate text-xs font-bold text-[#6b4423] sm:text-sm">
            {{ pageTitle }}
          </span>
          <span class="block truncate text-[10px] font-semibold text-[#6b4423]/70">
            {{ pageSubtitle }}
          </span>
        </div>
        <a
          :href="newTabUrl"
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
        :href="newTabUrl"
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
      :title="iframeTitle"
      class="min-h-0 w-full flex-1 border-0"
      allow="fullscreen"
    />
  </div>
</template>
