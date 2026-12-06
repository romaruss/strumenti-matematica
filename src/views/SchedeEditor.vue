<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  SheetInputSchema,
  type ActivityDefinition,
  type Sheet,
  type SheetInput,
  type SheetPage,
} from '@shared/schema'
import { schedeApi } from '@/api/schede'
import GameButton from '@/components/ui/GameButton.vue'
import A4Page from '@/components/schede/A4Page.vue'
import { GRADE_OPTIONS, SUBJECTS, SUBJECT_LABELS } from '@/config/subjects'
import { useAuthStore } from '@/stores/auth'
import '@/assets/schede.css'

const route = useRoute()
const auth = useAuthStore()
const id = computed(() => route.params.id as string)
const canPublish = computed(() => auth.canAccess('premium'))

const sheet = ref<Sheet | null>(null)
const activities = ref<ActivityDefinition[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const notice = ref('')

const filteredActivities = computed(() => {
  const current = sheet.value
  if (!current) return []
  return activities.value.filter(
    (activity) =>
      activity.metadata.subject === current.subject &&
      activity.metadata.grade.some((grade) => current.grade.includes(grade)),
  )
})

function toggleGrade(value: number) {
  if (!sheet.value) return
  const index = sheet.value.grade.indexOf(value)
  if (index >= 0) {
    if (sheet.value.grade.length > 1) sheet.value.grade.splice(index, 1)
    return
  }
  sheet.value.grade.push(value)
  sheet.value.grade.sort((a, b) => a - b)
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [loadedSheet, activityList] = await Promise.all([
      schedeApi.getSheet(id.value),
      schedeApi.listActivities(),
    ])
    sheet.value = loadedSheet
    activities.value = activityList
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di caricamento'
  } finally {
    loading.value = false
  }
}

function findPlacement(
  page: SheetPage,
  colsSpan: number,
  rowsSpan: number,
): { row: number; col: 0 | 1 } | null {
  const occupied = Array.from({ length: 4 }, () => [false, false])

  for (const placement of page.placements) {
    const spanCols = placement.activity.layout.colsSpan
    const spanRows = placement.activity.layout.rowsSpan
    for (let r = placement.row; r < placement.row + spanRows && r < 4; r++) {
      for (let c = placement.col; c < placement.col + spanCols && c < 2; c++) {
        occupied[r][c] = true
      }
    }
  }

  for (let row = 0; row + rowsSpan <= 4; row++) {
    for (let col = 0; col + colsSpan <= 2; col++) {
      let free = true
      for (let r = row; r < row + rowsSpan && free; r++) {
        for (let c = col; c < col + colsSpan; c++) {
          if (occupied[r][c]) {
            free = false
            break
          }
        }
      }
      if (free) return { row, col: col as 0 | 1 }
    }
  }

  return null
}

function addActivity(activity: ActivityDefinition) {
  if (!sheet.value) return

  const copy = JSON.parse(JSON.stringify(activity)) as ActivityDefinition
  const colsSpan = copy.layout.colsSpan
  const rowsSpan = copy.layout.rowsSpan
  const pages = sheet.value.pages

  let target: SheetPage | undefined = pages[pages.length - 1]
  let position = target ? findPlacement(target, colsSpan, rowsSpan) : null

  if (!position) {
    const newPage: SheetPage = { placements: [] }
    pages.push(newPage)
    target = newPage
    position = findPlacement(newPage, colsSpan, rowsSpan) ?? { row: 0, col: 0 }
  }

  if (!target) return

  target.placements.push({ activity: copy, row: position.row, col: position.col })
  notice.value = `Aggiunta “${copy.metadata.title}”. Ricorda di salvare.`
}

function removePlacement(pageIndex: number, placementIndex: number) {
  sheet.value?.pages[pageIndex]?.placements.splice(placementIndex, 1)
}

function movePlacement(
  pageIndex: number,
  payload: { index: number; row: number; col: 0 | 1 },
) {
  const placement = sheet.value?.pages[pageIndex]?.placements[payload.index]
  if (!placement) return
  placement.row = payload.row
  placement.col = payload.col
}

function resizePlacement(
  pageIndex: number,
  payload: { index: number; colsSpan: 1 | 2; rowsSpan: 1 | 2 | 3 | 4 },
) {
  const placement = sheet.value?.pages[pageIndex]?.placements[payload.index]
  if (!placement) return
  placement.activity.layout.colsSpan = payload.colsSpan
  placement.activity.layout.rowsSpan = payload.rowsSpan
}

function addPage() {
  sheet.value?.pages.push({ placements: [] })
}

function removePage(pageIndex: number) {
  if (!sheet.value || sheet.value.pages.length <= 1) return
  if (!window.confirm('Rimuovere questa pagina e le attività che contiene?')) return
  sheet.value.pages.splice(pageIndex, 1)
}

async function save() {
  if (!sheet.value) return
  error.value = ''
  notice.value = ''

  const input: SheetInput = {
    title: sheet.value.title,
    subject: sheet.value.subject,
    grade: [...sheet.value.grade],
    isPublished: sheet.value.isPublished,
    pages: sheet.value.pages,
  }
  const parsed = SheetInputSchema.safeParse(input)
  if (!parsed.success) {
    error.value = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'dati'}: ${issue.message}`)
      .join(' · ')
    return
  }

  saving.value = true
  try {
    sheet.value = await schedeApi.updateSheet(id.value, parsed.data)
    notice.value = 'Scheda salvata.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di salvataggio'
  } finally {
    saving.value = false
  }
}

function printSheet() {
  window.print()
}

onMounted(() => {
  document.body.classList.add('printing-sheet')
  load()
})

onBeforeUnmount(() => {
  document.body.classList.remove('printing-sheet')
})
</script>

<template>
  <section class="page-wrap sheet-editor">
    <p v-if="loading" class="no-print text-slate-500">Caricamento…</p>
    <p v-if="error" class="no-print mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>

    <template v-if="sheet">
      <header class="no-print mb-6 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <RouterLink to="/schede">
            <GameButton variant="ghost">← Schede</GameButton>
          </RouterLink>
          <div class="flex flex-wrap gap-2">
            <GameButton variant="secondary" @click="addPage">＋ Pagina</GameButton>
            <GameButton v-if="canPublish" variant="secondary" @click="printSheet">
              🖨 Stampa / PDF
            </GameButton>
            <GameButton variant="primary" :disabled="saving" @click="save">
              {{ saving ? 'Salvataggio…' : '💾 Salva' }}
            </GameButton>
          </div>
        </div>
        <input v-model="sheet.title" class="fun-input max-w-xl" maxlength="120" />
        <div class="flex flex-wrap items-end gap-4">
          <label class="min-w-44">
            <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Materia
            </span>
            <select v-model="sheet.subject" class="fun-input max-w-xs">
              <option v-for="option in SUBJECTS" :key="option.value" :value="option.value">
                {{ option.emoji }} {{ option.label }}
              </option>
            </select>
          </label>
          <div>
            <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
              Classi
            </span>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="value in GRADE_OPTIONS"
                :key="value"
                type="button"
                class="rounded-full px-3 py-1.5 text-sm font-bold transition"
                :class="
                  sheet.grade.includes(value)
                    ? 'bg-brand-500 text-white'
                    : 'bg-white text-slate-500 ring-1 ring-brand-200 hover:bg-brand-50'
                "
                @click="toggleGrade(value)"
              >
                {{ value }}ª
              </button>
            </div>
          </div>
          <label class="flex items-center gap-2 pb-2">
            <input
              v-model="sheet.isPublished"
              type="checkbox"
              class="fun-check"
              :disabled="!canPublish"
            />
            <span class="font-semibold text-slate-700">Pubblicata nel catalogo</span>
          </label>
        </div>
        <p v-if="!canPublish" class="text-xs text-slate-400">
          La pubblicazione è riservata agli utenti Premium.
        </p>
        <p v-if="notice" class="text-sm font-semibold text-fun-green">{{ notice }}</p>
      </header>

      <div class="sheet-editor-body flex flex-col gap-6 2xl:flex-row 2xl:items-start">
        <div class="sheet-canvas order-2 min-w-0 flex-1 overflow-auto 2xl:order-1">
          <div class="sheet-pages">
            <div
              v-for="(page, pageIndex) in sheet.pages"
              :key="pageIndex"
              class="sheet-page-wrap"
            >
              <div
                class="no-print flex w-[210mm] shrink-0 items-center justify-between px-1 text-sm font-semibold text-slate-500"
              >
                <span>Pagina {{ pageIndex + 1 }}</span>
                <button
                  v-if="sheet.pages.length > 1"
                  type="button"
                  class="text-fun-red hover:underline"
                  @click="removePage(pageIndex)"
                >
                  Rimuovi pagina
                </button>
              </div>
              <A4Page
                :page="page"
                @remove="(placementIndex) => removePlacement(pageIndex, placementIndex)"
                @move="(payload) => movePlacement(pageIndex, payload)"
                @resize="(payload) => resizePlacement(pageIndex, payload)"
              />
            </div>
          </div>
        </div>

        <aside class="no-print order-1 w-full shrink-0 2xl:order-2 2xl:w-72">
          <div class="rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100">
            <h2 class="mb-1 font-display text-lg font-bold text-brand-700">Catalogo attività</h2>
            <p class="mb-3 text-xs text-slate-400">
              Aggiungi un’attività: viene inserita nel primo spazio libero. Trascina ✥ per
              spostarla e ◢ per ridimensionarla.
            </p>

            <p v-if="filteredActivities.length === 0" class="text-sm text-slate-500">
              Nessuna attività disponibile per questa materia e classe.
            </p>

            <ul class="space-y-2">
              <li
                v-for="activity in filteredActivities"
                :key="activity.id"
                class="flex items-center justify-between gap-2 rounded-2xl bg-brand-50 p-2.5"
              >
                <div class="min-w-0">
                  <p class="truncate text-sm font-bold text-slate-700">
                    {{ activity.metadata.title }}
                  </p>
                  <p class="text-xs text-slate-400">
                    {{ SUBJECT_LABELS[activity.metadata.subject] }} ·
                    {{ activity.layout.colsSpan }}×{{ activity.layout.rowsSpan }}
                  </p>
                </div>
                <GameButton variant="secondary" size="sm" @click="addActivity(activity)">
                  ＋
                </GameButton>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </template>
  </section>
</template>
