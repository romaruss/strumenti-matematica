<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { ActivityDefinition, Sheet } from '@shared/schema'
import { schedeApi } from '@/api/schede'
import GameButton from '@/components/ui/GameButton.vue'
import CatalogFilters from '@/components/catalog/CatalogFilters.vue'
import { SUBJECT_LABELS, gradeLabel } from '@/config/subjects'
import { matchesCatalogFilters, useCatalogFilters } from '@/composables/useCatalogFilters'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const activities = ref<ActivityDefinition[]>([])
const sheets = ref<Sheet[]>([])
const loading = ref(true)
const error = ref('')
const busy = ref('')
const activeTab = ref<'activities' | 'sheets'>('activities')

const { subject, grade, hasFilters, subjectName, clear } = useCatalogFilters()

const filteredActivities = computed(() =>
  activities.value.filter((activity) =>
    matchesCatalogFilters(activity.metadata, subject.value, grade.value),
  ),
)

const filteredSheets = computed(() =>
  sheets.value.filter(
    (sheet) =>
      matchesCatalogFilters(sheet, subject.value, grade.value) &&
      (auth.canAccess('admin') || sheet.authorId === auth.uid),
  ),
)

const canCreate = computed(() => auth.canAccess('registered'))
const canPublish = computed(() => auth.canAccess('premium'))

function canManage(item: { authorId: string }): boolean {
  return auth.canAccess('admin') || item.authorId === auth.uid
}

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
      subject: subject.value || 'matematica',
      grade: grade.value ? [grade.value] : [1, 2, 3, 4, 5],
      isPublished: false,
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
    <header class="page-toolbar">
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          Schede didattiche 📄
        </h1>
        <p class="hidden truncate text-sm text-slate-500 lg:block">
          Attività e schede A4 pronte da stampare.
        </p>
      </div>
      <div class="flex shrink-0 flex-wrap gap-2">
        <RouterLink v-if="canPublish" to="/schede/canva">
          <GameButton variant="secondary" size="sm">🎨 Canva</GameButton>
        </RouterLink>
        <RouterLink v-if="canCreate" to="/schede/attivita/nuova">
          <GameButton variant="secondary" size="sm">+ Attività</GameButton>
        </RouterLink>
        <GameButton
          v-if="canCreate"
          variant="primary"
          size="sm"
          :disabled="busy === 'create-sheet'"
          @click="createSheet"
        >
          + Scheda
        </GameButton>
      </div>
    </header>

    <div
      v-if="!auth.loading && !auth.isAuthenticated"
      class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-brand-50 p-4"
    >
      <p class="font-semibold text-brand-700">
        Stai vedendo i contenuti pubblici. Accedi per creare le tue schede.
      </p>
      <RouterLink to="/login">
        <GameButton variant="secondary">Accedi</GameButton>
      </RouterLink>
    </div>

    <div
      v-else-if="auth.isAuthenticated && !canPublish"
      class="mb-6 rounded-3xl bg-fun-amber/15 p-4 text-sm text-slate-700"
    >
      Con un account registrato puoi creare bozze private. Passa a Premium per pubblicare
      contenuti nel catalogo pubblico.
    </div>

    <CatalogFilters
      :subject="subject"
      :grade="grade"
      @update:subject="subject = $event"
      @update:grade="grade = $event"
      @clear="clear"
    />

    <div class="no-scrollbar mb-3 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 shadow-sm ring-1 ring-brand-100 lg:inline-flex lg:overflow-visible">
      <button
        type="button"
        class="app-tab flex-1 whitespace-nowrap lg:flex-none lg:px-6"
        :class="{ 'app-tab--active': activeTab === 'activities' }"
        @click="activeTab = 'activities'"
      >
        🧩 Attività ({{ filteredActivities.length }})
      </button>
      <button
        type="button"
        class="app-tab flex-1 whitespace-nowrap lg:flex-none lg:px-6"
        :class="{ 'app-tab--active': activeTab === 'sheets' }"
        @click="activeTab = 'sheets'"
      >
        📄 Le tue schede ({{ filteredSheets.length }})
      </button>
    </div>

    <p v-if="hasFilters" class="mb-3 text-xs font-semibold text-brand-700">
      Filtri attivi: {{ subjectName }}
      <span v-if="grade">· {{ grade }}ª classe</span>
    </p>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>
    <p v-if="loading" class="text-slate-500">Caricamento…</p>

    <template v-else>
      <section v-if="activeTab === 'activities'">
        <p v-if="filteredActivities.length === 0" class="text-slate-500">
          {{ hasFilters ? 'Nessuna attività per questi filtri.' : 'Nessuna attività. Creane una con “Nuova attività”.' }}
        </p>

        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <article
            v-for="activity in filteredActivities"
            :key="activity.id"
            class="flex flex-col rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100"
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
                {{ SUBJECT_LABELS[activity.metadata.subject] }}
              </span>
              <span class="rounded-full bg-fun-blue/15 px-2 py-0.5 text-fun-blue">
                {{ gradeLabel(activity.metadata.grade) }}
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

            <div v-if="canManage(activity)" class="mt-auto flex items-center gap-2">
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
                Elimina
              </GameButton>
            </div>
            <p v-else class="mt-auto text-xs font-semibold text-slate-400">
              Contenuto pubblico
            </p>
          </article>
        </div>
      </section>

      <section v-if="activeTab === 'sheets'">
        <template v-if="auth.isAuthenticated">
        <p v-if="filteredSheets.length === 0" class="text-slate-500">
          {{ hasFilters ? 'Nessuna scheda per questi filtri.' : 'Nessuna scheda. Creane una con “Nuova scheda”.' }}
        </p>

        <ul class="grid gap-3">
          <li
            v-for="sheet in filteredSheets"
            :key="sheet.id"
            class="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100"
          >
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-lg font-bold text-slate-800">{{ sheet.title }}</h3>
                <span
                  class="rounded-full px-2 py-0.5 text-xs font-bold"
                  :class="
                    sheet.isPublished
                      ? 'bg-fun-green/15 text-fun-green'
                      : 'bg-slate-200 text-slate-500'
                  "
                >
                  {{ sheet.isPublished ? 'Pubblicata' : 'Bozza' }}
                </span>
              </div>
              <div class="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold">
                <span class="rounded-full bg-brand-100 px-2 py-0.5 text-brand-700">
                  {{ SUBJECT_LABELS[sheet.subject] }}
                </span>
                <span class="rounded-full bg-fun-blue/15 px-2 py-0.5 text-fun-blue">
                  {{ gradeLabel(sheet.grade) }}
                </span>
              </div>
              <p class="mt-1 text-sm text-slate-400">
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
                Elimina
              </GameButton>
            </div>
          </li>
        </ul>
        </template>
        <div v-else class="app-card p-6 text-center">
          <p class="text-lg font-bold text-slate-700">Accedi per vedere le tue schede</p>
          <p class="mt-1 text-sm text-slate-500">
            Con un account registrato puoi creare e conservare le tue schede.
          </p>
          <RouterLink to="/login" class="mt-4 inline-block">
            <GameButton variant="secondary">Accedi</GameButton>
          </RouterLink>
        </div>
      </section>
    </template>
  </section>
</template>
