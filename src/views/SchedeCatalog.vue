<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { ActivityDefinition, Sheet } from '@shared/schema'
import { schedeApi } from '@/api/schede'
import GameButton from '@/components/ui/GameButton.vue'

const router = useRouter()

const activities = ref<ActivityDefinition[]>([])
const sheets = ref<Sheet[]>([])
const loading = ref(true)
const error = ref('')
const busy = ref('')

const typeLabels: Record<string, string> = {
  arithmetic_grid: '🔢 Operazioni',
  matching: '🔗 Collega',
  cloze: '✏️ Testo bucato',
  true_false: '✅ Vero/Falso',
  open_questions: '📝 Domande aperte',
  canva_design: '🎨 Canva',
  word_problem: '📖 Problema',
  unplugged_coding: '🧭 Coding',
  rich_text_box: '📄 Testo',
}

function typeLabel(type: string): string {
  return typeLabels[type] ?? type
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [activityList, sheetList] = await Promise.all([
      schedeApi.listActivities(),
      schedeApi.listSheets(),
    ])
    activities.value = activityList
    sheets.value = sheetList
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di caricamento'
  } finally {
    loading.value = false
  }
}

async function createSheet() {
  busy.value = 'create-sheet'
  try {
    const sheet = await schedeApi.createSheet({
      title: 'Scheda senza titolo',
      pages: [{ placements: [] }],
    })
    await router.push(`/schede/${sheet.id}`)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di creazione'
  } finally {
    busy.value = ''
  }
}

async function removeActivity(id: string) {
  if (!window.confirm('Eliminare questa attività dal catalogo?')) return
  busy.value = id
  try {
    await schedeApi.deleteActivity(id)
    await load()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di eliminazione'
  } finally {
    busy.value = ''
  }
}

async function removeSheet(id: string) {
  if (!window.confirm('Eliminare questa scheda?')) return
  busy.value = id
  try {
    await schedeApi.deleteSheet(id)
    await load()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di eliminazione'
  } finally {
    busy.value = ''
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <header class="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-4xl font-bold text-brand-700">Schede didattiche 📄</h1>
        <p class="mt-1 text-lg text-slate-500">
          Crea attività e componi schede A4 pronte da stampare.
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <RouterLink to="/schede/canva">
          <GameButton variant="secondary">🎨 Importa da Canva</GameButton>
        </RouterLink>
        <RouterLink to="/schede/attivita/nuova">
          <GameButton variant="secondary">＋ Nuova attività</GameButton>
        </RouterLink>
        <GameButton
          variant="primary"
          :disabled="busy === 'create-sheet'"
          @click="createSheet"
        >
          ＋ Nuova scheda
        </GameButton>
      </div>
    </header>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>
    <p v-if="loading" class="text-slate-500">Caricamento…</p>

    <template v-else>
      <section class="mb-10">
        <h2 class="mb-3 text-2xl font-bold text-brand-700">Catalogo attività</h2>
        <p v-if="activities.length === 0" class="text-slate-500">
          Nessuna attività. Creane una con “Nuova attività”.
        </p>

        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <article
            v-for="activity in activities"
            :key="activity.id"
            class="flex flex-col rounded-3xl bg-white p-5 shadow-fun ring-1 ring-brand-100"
          >
            <div class="mb-2 flex items-start justify-between gap-2">
              <h3 class="text-lg font-bold text-slate-800">{{ activity.metadata.title }}</h3>
              <span
                class="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold"
                :class="
                  activity.metadata.isPublished
                    ? 'bg-fun-green/15 text-fun-green'
                    : 'bg-slate-200 text-slate-500'
                "
              >
                {{ activity.metadata.isPublished ? 'Pubblicata' : 'Bozza' }}
              </span>
            </div>

            <div class="mb-3 flex flex-wrap gap-1.5 text-xs font-semibold">
              <span class="rounded-full bg-brand-100 px-2 py-0.5 text-brand-700">
                {{ activity.metadata.subject }}
              </span>
              <span class="rounded-full bg-fun-blue/15 px-2 py-0.5 text-fun-blue">
                Classi {{ activity.metadata.grade.join(', ') }}
              </span>
              <span class="rounded-full bg-fun-amber/15 px-2 py-0.5 text-fun-amber">
                {{ activity.layout.colsSpan }}×{{ activity.layout.rowsSpan }}
              </span>
              <span class="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
                {{ typeLabel(activity.payload.type) }}
              </span>
            </div>

            <p v-if="activity.metadata.tags.length" class="mb-3 text-sm text-slate-400">
              #{{ activity.metadata.tags.join(' #') }}
            </p>

            <div class="mt-auto flex items-center gap-2">
              <RouterLink
                v-if="activity.payload.type !== 'canva_design'"
                :to="`/schede/attivita/${activity.id}`"
                class="flex-1"
              >
                <GameButton variant="secondary" block>✏️ Modifica</GameButton>
              </RouterLink>
              <p
                v-else
                class="flex-1 rounded-2xl bg-brand-50 px-3 py-2 text-center text-xs font-semibold text-brand-700"
              >
                Importata da Canva
              </p>
              <GameButton
                variant="danger"
                :disabled="busy === activity.id"
                @click="removeActivity(activity.id)"
              >
                🗑
              </GameButton>
            </div>
          </article>
        </div>
      </section>

      <section>
        <h2 class="mb-3 text-2xl font-bold text-brand-700">Le tue schede</h2>
        <p v-if="sheets.length === 0" class="text-slate-500">
          Nessuna scheda. Creane una con “Nuova scheda”.
        </p>

        <ul class="grid gap-3">
          <li
            v-for="sheet in sheets"
            :key="sheet.id"
            class="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100"
          >
            <div>
              <h3 class="text-lg font-bold text-slate-800">{{ sheet.title }}</h3>
              <p class="text-sm text-slate-400">
                {{ sheet.pages.length }}
                {{ sheet.pages.length === 1 ? 'pagina' : 'pagine' }} · aggiornata
                {{ formatDate(sheet.updatedAt) }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <RouterLink :to="`/schede/${sheet.id}`">
                <GameButton variant="primary">Apri</GameButton>
              </RouterLink>
              <GameButton
                variant="danger"
                :disabled="busy === sheet.id"
                @click="removeSheet(sheet.id)"
              >
                🗑
              </GameButton>
            </div>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
