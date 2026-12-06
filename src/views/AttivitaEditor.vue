<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ActivityInputSchema,
  type ActivityDefinition,
  type ActivityMetadata,
  type ActivityPayload,
  type ArithmeticGridConfig,
} from '@shared/schema'
import { schedeApi } from '@/api/schede'
import GameButton from '@/components/ui/GameButton.vue'
import ActivityRenderer from '@/components/schede/ActivityRenderer.vue'
import { GRADE_OPTIONS, SUBJECTS } from '@/config/subjects'
import { useAuthStore } from '@/stores/auth'

type SupportedType =
  | 'arithmetic_grid'
  | 'matching'
  | 'cloze'
  | 'true_false'
  | 'open_questions'

type StatementAnswer = '' | 'true' | 'false'

interface PairDraft {
  id: string
  left: string
  right: string
}

interface StatementDraft {
  id: string
  text: string
  answer: StatementAnswer
}

interface QuestionDraft {
  id: string
  text: string
  lines: number
}

let uidCounter = 0
function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  uidCounter += 1
  return `item-${Date.now()}-${uidCounter}`
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const canPublish = computed(() => auth.canAccess('premium'))

const id = computed(() => (route.params.id as string | undefined) ?? '')
const isEdit = computed(() => Boolean(id.value))

const gradeOptions = GRADE_OPTIONS

const typeCards: { value: SupportedType; emoji: string; label: string; description: string }[] = [
  {
    value: 'arithmetic_grid',
    emoji: '🔢',
    label: 'Operazioni',
    description: 'Calcoli generati automaticamente.',
  },
  {
    value: 'matching',
    emoji: '🔗',
    label: 'Collega le opzioni',
    description: 'Abbina gli elementi di due colonne.',
  },
  {
    value: 'cloze',
    emoji: '✏️',
    label: 'Testo bucato',
    description: 'Completa il testo con le parole mancanti.',
  },
  {
    value: 'true_false',
    emoji: '✅',
    label: 'Vero o falso',
    description: 'Segna V o F per ogni affermazione.',
  },
  {
    value: 'open_questions',
    emoji: '📝',
    label: 'Domande aperte',
    description: 'Domande con righe per la risposta.',
  },
]

const form = reactive({
  title: '',
  subject: 'matematica' as ActivityMetadata['subject'],
  grades: [1] as number[],
  tags: '',
  isPublished: false,
  colsSpan: 1 as number,
  rowsSpan: 1 as number,
  type: 'arithmetic_grid' as SupportedType,
  arithmetic: {
    instruction: 'Calcola in colonna o in riga:',
    operation: 'add' as ArithmeticGridConfig['operation'],
    minVal: 1,
    maxVal: 20,
    count: 8,
    columns: 2,
    showSquaredGrid: true,
    seed: '1',
  },
  matching: {
    instruction:
      'Collega ogni elemento della colonna A alla corrispondenza nella colonna B. Scrivi la lettera.',
    leftTitle: 'Colonna A',
    rightTitle: 'Colonna B',
    pairs: [{ id: uid(), left: '', right: '' }] as PairDraft[],
    shuffleRight: true,
    seed: '1',
    showAnswerLines: true,
  },
  cloze: {
    instruction: 'Completa il testo inserendo le parole mancanti.',
    text: '',
    showWordBank: false,
    wordBank: '',
  },
  trueFalse: {
    instruction: 'Indica se le affermazioni sono vere (V) o false (F).',
    statements: [{ id: uid(), text: '', answer: '' as StatementAnswer }] as StatementDraft[],
  },
  open: {
    instruction: 'Rispondi alle domande.',
    questions: [{ id: uid(), text: '', lines: 2 }] as QuestionDraft[],
  },
})

const loading = ref(false)
const saving = ref(false)
const unsupported = ref(false)
const error = ref('')

const cols = computed(() => (form.colsSpan === 2 ? 2 : 1))
const rows = computed(() => ([1, 2, 3, 4].includes(form.rowsSpan) ? form.rowsSpan : 1))
const slotWidthMm = computed(() => cols.value * 93 + (cols.value - 1) * 4)
const slotHeightMm = computed(() => rows.value * 66.25 + (rows.value - 1) * 4)
const slotSize = computed(() => `${slotWidthMm.value} mm × ${slotHeightMm.value} mm`)

const MM_TO_PX = 96 / 25.4
const previewScale = computed(() => Math.min(1, 360 / (slotWidthMm.value * MM_TO_PX)))
const previewOuterStyle = computed(() => ({
  width: `${slotWidthMm.value * MM_TO_PX * previewScale.value}px`,
  height: `${slotHeightMm.value * MM_TO_PX * previewScale.value}px`,
}))
const previewInnerStyle = computed(() => ({
  width: `${slotWidthMm.value}mm`,
  height: `${slotHeightMm.value}mm`,
  transform: `scale(${previewScale.value})`,
  transformOrigin: 'top left',
}))

const blankCount = computed(() => (form.cloze.text.match(/_{3,}/g) ?? []).length)

function randomSeed(): string {
  return String(Math.floor(Math.random() * 1_000_000))
}

function randomize(target: 'arithmetic' | 'matching') {
  if (target === 'arithmetic') form.arithmetic.seed = randomSeed()
  else form.matching.seed = randomSeed()
}

function selectType(type: SupportedType) {
  form.type = type
  unsupported.value = false
  error.value = ''
}

function addPair() {
  form.matching.pairs.push({ id: uid(), left: '', right: '' })
}

function removePair(index: number) {
  if (form.matching.pairs.length <= 1) return
  form.matching.pairs.splice(index, 1)
}

function addStatement() {
  form.trueFalse.statements.push({ id: uid(), text: '', answer: '' })
}

function removeStatement(index: number) {
  if (form.trueFalse.statements.length <= 1) return
  form.trueFalse.statements.splice(index, 1)
}

function addQuestion() {
  form.open.questions.push({ id: uid(), text: '', lines: 2 })
}

function removeQuestion(index: number) {
  if (form.open.questions.length <= 1) return
  form.open.questions.splice(index, 1)
}

function buildPayload(): ActivityPayload {
  switch (form.type) {
    case 'arithmetic_grid':
      return {
        type: 'arithmetic_grid',
        config: {
          instruction: form.arithmetic.instruction.trim() || 'Calcola in colonna o in riga:',
          operation: form.arithmetic.operation,
          minVal: form.arithmetic.minVal,
          maxVal: form.arithmetic.maxVal,
          count: form.arithmetic.count,
          columns: form.arithmetic.columns,
          showSquaredGrid: form.arithmetic.showSquaredGrid,
          seed: form.arithmetic.seed.trim() === '' ? undefined : Number(form.arithmetic.seed),
        },
      }
    case 'matching':
      return {
        type: 'matching',
        config: {
          instruction:
            form.matching.instruction.trim() ||
            'Collega ogni elemento della colonna A alla corrispondenza nella colonna B.',
          answerMode: 'free_text',
          leftTitle: form.matching.leftTitle.trim() || 'Colonna A',
          rightTitle: form.matching.rightTitle.trim() || 'Colonna B',
          pairs: form.matching.pairs
            .filter((pair) => pair.left.trim() || pair.right.trim())
            .map((pair) => ({
              id: pair.id,
              left: pair.left.trim(),
              right: pair.right.trim(),
            })),
          shuffleRight: form.matching.shuffleRight,
          seed: form.matching.seed.trim() === '' ? undefined : Number(form.matching.seed),
          showAnswerLines: form.matching.showAnswerLines,
        },
      }
    case 'cloze':
      return {
        type: 'cloze',
        config: {
          instruction: form.cloze.instruction.trim() || 'Completa il testo.',
          answerMode: 'free_text',
          text: form.cloze.text,
          showWordBank: form.cloze.showWordBank,
          wordBank: form.cloze.wordBank
            .split(',')
            .map((word) => word.trim())
            .filter(Boolean),
        },
      }
    case 'true_false':
      return {
        type: 'true_false',
        config: {
          instruction: form.trueFalse.instruction.trim() || 'Vero o falso?',
          answerMode: 'free_text',
          statements: form.trueFalse.statements
            .filter((statement) => statement.text.trim())
            .map((statement) => ({
              id: statement.id,
              text: statement.text.trim(),
              answer: statement.answer === '' ? undefined : statement.answer,
            })),
        },
      }
    case 'open_questions':
      return {
        type: 'open_questions',
        config: {
          instruction: form.open.instruction.trim() || 'Rispondi alle domande.',
          answerMode: 'free_text',
          questions: form.open.questions
            .filter((question) => question.text.trim())
            .map((question) => ({
              id: question.id,
              text: question.text.trim(),
              lines: question.lines,
            })),
        },
      }
  }

  throw new Error('Tipo di attività non supportato')
}

function buildInput() {
  return {
    layout: {
      colsSpan: (form.colsSpan === 2 ? 2 : 1) as 1 | 2,
      rowsSpan: ([1, 2, 3, 4].includes(form.rowsSpan) ? form.rowsSpan : 1) as 1 | 2 | 3 | 4,
    },
    metadata: {
      title: form.title.trim(),
      subject: form.subject,
      grade: [...form.grades].sort((a, b) => a - b),
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      isPublished: form.isPublished,
    },
    payload: buildPayload(),
  }
}

const previewActivity = computed<ActivityDefinition>(() => ({
  id: 'preview',
  authorId: 'preview',
  createdAt: '1970-01-01T00:00:00.000Z',
  updatedAt: '1970-01-01T00:00:00.000Z',
  ...buildInput(),
}))

async function load() {
  if (!id.value) return
  loading.value = true
  error.value = ''
  try {
    const activity = await schedeApi.getActivity(id.value)
    form.title = activity.metadata.title
    form.subject = activity.metadata.subject
    form.grades = [...activity.metadata.grade]
    form.tags = activity.metadata.tags.join(', ')
    form.isPublished = activity.metadata.isPublished
    form.colsSpan = activity.layout.colsSpan
    form.rowsSpan = activity.layout.rowsSpan

    const payload = activity.payload
    switch (payload.type) {
      case 'arithmetic_grid': {
        const config = payload.config
        form.type = 'arithmetic_grid'
        form.arithmetic.instruction = config.instruction
        form.arithmetic.operation = config.operation
        form.arithmetic.minVal = config.minVal
        form.arithmetic.maxVal = config.maxVal
        form.arithmetic.count = config.count
        form.arithmetic.columns = config.columns
        form.arithmetic.showSquaredGrid = config.showSquaredGrid
        form.arithmetic.seed = config.seed === undefined ? '' : String(config.seed)
        break
      }
      case 'matching': {
        const config = payload.config
        form.type = 'matching'
        form.matching.instruction = config.instruction
        form.matching.leftTitle = config.leftTitle
        form.matching.rightTitle = config.rightTitle
        form.matching.pairs = config.pairs.map((pair) => ({ ...pair }))
        form.matching.shuffleRight = config.shuffleRight
        form.matching.seed = config.seed === undefined ? '' : String(config.seed)
        form.matching.showAnswerLines = config.showAnswerLines
        break
      }
      case 'cloze': {
        const config = payload.config
        form.type = 'cloze'
        form.cloze.instruction = config.instruction
        form.cloze.text = config.text
        form.cloze.showWordBank = config.showWordBank
        form.cloze.wordBank = config.wordBank.join(', ')
        break
      }
      case 'true_false': {
        const config = payload.config
        form.type = 'true_false'
        form.trueFalse.instruction = config.instruction
        form.trueFalse.statements = config.statements.map((statement) => ({
          id: statement.id,
          text: statement.text,
          answer: statement.answer ?? '',
        }))
        break
      }
      case 'open_questions': {
        const config = payload.config
        form.type = 'open_questions'
        form.open.instruction = config.instruction
        form.open.questions = config.questions.map((question) => ({ ...question }))
        break
      }
      default:
        unsupported.value = true
        error.value =
          'Questo tipo di attività non è ancora modificabile con questo editor. Puoi comunque crearne uno nuovo.'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di caricamento'
  } finally {
    loading.value = false
  }
}

async function save() {
  if (unsupported.value) return
  error.value = ''

  const parsed = ActivityInputSchema.safeParse(buildInput())
  if (!parsed.success) {
    error.value = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'dati'}: ${issue.message}`)
      .join(' · ')
    return
  }

  const payload = parsed.data.payload
  if (payload.type === 'arithmetic_grid' && payload.config.maxVal <= payload.config.minVal) {
    error.value = 'Il valore massimo deve essere maggiore del minimo.'
    return
  }
  if (payload.type === 'cloze' && !/_{3,}/.test(payload.config.text)) {
    error.value = 'Nel testo bucato inserisci almeno un buco usando ___ (tre underscore).'
    return
  }

  saving.value = true
  try {
    if (id.value) {
      await schedeApi.updateActivity(id.value, parsed.data)
    } else {
      await schedeApi.createActivity(parsed.data)
    }
    await router.push('/schede')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di salvataggio'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <header class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-bold text-brand-700">
          {{ isEdit ? 'Modifica attività' : 'Nuova attività' }}
        </h1>
        <p class="text-slate-500">Crea esercizi di vario tipo per il catalogo delle schede.</p>
      </div>
      <RouterLink to="/schede">
        <GameButton variant="ghost">← Torna alle schede</GameButton>
      </RouterLink>
    </header>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>
    <p v-if="loading" class="text-slate-500">Caricamento…</p>

    <form v-else class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_auto]" @submit.prevent="save">
      <div class="space-y-6">
        <div class="space-y-4 rounded-4xl bg-white p-6 shadow-fun ring-1 ring-brand-100">
          <div class="grid gap-4 sm:grid-cols-2">
            <label class="block sm:col-span-2">
              <span class="mb-1 block font-semibold text-slate-700">Titolo</span>
              <input
                v-model="form.title"
                class="fun-input"
                maxlength="80"
                placeholder="Es. Addizioni entro il 20"
              />
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Materia</span>
              <select v-model="form.subject" class="fun-input">
                <option v-for="option in SUBJECTS" :key="option.value" :value="option.value">
                  {{ option.emoji }} {{ option.label }}
                </option>
              </select>
            </label>

            <div>
              <span class="mb-1 block font-semibold text-slate-700">Classi</span>
              <div class="flex flex-wrap gap-3">
                <label
                  v-for="grade in gradeOptions"
                  :key="grade"
                  class="flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2"
                >
                  <input v-model="form.grades" type="checkbox" class="fun-check" :value="grade" />
                  <span class="font-semibold text-slate-700">{{ grade }}ª</span>
                </label>
              </div>
            </div>

            <label class="block sm:col-span-2">
              <span class="mb-1 block font-semibold text-slate-700">Tag (separati da virgola)</span>
              <input v-model="form.tags" class="fun-input" placeholder="addizioni, calcolo" />
            </label>
          </div>

          <label class="flex items-center gap-2">
            <input
              v-model="form.isPublished"
              type="checkbox"
              class="fun-check"
              :disabled="!canPublish"
            />
            <span class="font-semibold text-slate-700">Pubblicata nel catalogo</span>
          </label>
          <p v-if="!canPublish" class="text-xs text-slate-400">
            La pubblicazione è riservata agli utenti Premium.
          </p>
        </div>

        <fieldset class="rounded-3xl bg-brand-50 p-4">
          <legend class="px-2 font-display font-bold text-brand-700">Dimensioni nello slot</legend>
          <div class="grid gap-4 sm:grid-cols-3">
            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Colonne (1–2)</span>
              <select v-model.number="form.colsSpan" class="fun-input">
                <option :value="1">1</option>
                <option :value="2">2</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Righe (1–4)</span>
              <select v-model.number="form.rowsSpan" class="fun-input">
                <option :value="1">1</option>
                <option :value="2">2</option>
                <option :value="3">3</option>
                <option :value="4">4</option>
              </select>
            </label>
            <div class="flex items-end">
              <p class="text-sm font-semibold text-slate-500">Occupazione: {{ slotSize }}</p>
            </div>
          </div>
        </fieldset>

        <fieldset class="rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100">
          <legend class="px-2 font-display font-bold text-brand-700">Tipo di attività</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <button
              v-for="card in typeCards"
              :key="card.value"
              type="button"
              class="rounded-3xl border-2 p-4 text-left transition"
              :class="
                form.type === card.value
                  ? 'border-brand-500 bg-brand-50'
                  : 'border-slate-100 bg-slate-50 hover:border-brand-200 hover:bg-brand-50/50'
              "
              @click="selectType(card.value)"
            >
              <div class="mb-1 text-2xl">{{ card.emoji }}</div>
              <p class="font-display font-bold text-slate-800">{{ card.label }}</p>
              <p class="text-sm text-slate-500">{{ card.description }}</p>
            </button>
          </div>
        </fieldset>

        <fieldset class="rounded-3xl bg-fun-amber/10 p-4">
          <legend class="px-2 font-display font-bold text-brand-700">Contenuto</legend>

          <div v-if="form.type === 'arithmetic_grid'" class="grid gap-4 sm:grid-cols-2">
            <label class="block sm:col-span-2">
              <span class="mb-1 block font-semibold text-slate-700">Consegna</span>
              <input v-model="form.arithmetic.instruction" class="fun-input" />
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Operazione</span>
              <select v-model="form.arithmetic.operation" class="fun-input">
                <option value="add">Addizioni</option>
                <option value="sub">Sottrazioni</option>
                <option value="mul">Moltiplicazioni</option>
                <option value="div">Divisioni</option>
                <option value="mixed">Miste</option>
              </select>
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Numero operazioni</span>
              <input
                v-model.number="form.arithmetic.count"
                type="number"
                min="1"
                max="24"
                class="fun-input"
              />
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Valore minimo</span>
              <input
                v-model.number="form.arithmetic.minVal"
                type="number"
                min="0"
                max="10000"
                class="fun-input"
              />
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Valore massimo</span>
              <input
                v-model.number="form.arithmetic.maxVal"
                type="number"
                min="0"
                max="10000"
                class="fun-input"
              />
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Colonne operazioni (1–4)</span>
              <select v-model.number="form.arithmetic.columns" class="fun-input">
                <option :value="1">1</option>
                <option :value="2">2</option>
                <option :value="3">3</option>
                <option :value="4">4</option>
              </select>
            </label>

            <label class="flex items-center gap-2 self-end pb-2">
              <input v-model="form.arithmetic.showSquaredGrid" type="checkbox" class="fun-check" />
              <span class="font-semibold text-slate-700">Sfondo a quadretti</span>
            </label>

            <div class="sm:col-span-2">
              <span class="mb-1 block font-semibold text-slate-700">Seed (numeri stabili)</span>
              <div class="flex items-center gap-2">
                <input v-model="form.arithmetic.seed" type="number" class="fun-input" />
                <GameButton variant="secondary" type="button" @click="randomize('arithmetic')">
                  🎲 Rigenera
                </GameButton>
              </div>
            </div>
          </div>

          <div v-else-if="form.type === 'matching'" class="space-y-4">
            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Consegna</span>
              <input v-model="form.matching.instruction" class="fun-input" />
            </label>

            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1 block font-semibold text-slate-700">Titolo colonna A</span>
                <input v-model="form.matching.leftTitle" class="fun-input" />
              </label>
              <label class="block">
                <span class="mb-1 block font-semibold text-slate-700">Titolo colonna B</span>
                <input v-model="form.matching.rightTitle" class="fun-input" />
              </label>
            </div>

            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-slate-700">Coppie da collegare</span>
                <span class="text-xs text-slate-400">{{ form.matching.pairs.length }} coppie</span>
              </div>

              <div
                v-for="(pair, index) in form.matching.pairs"
                :key="pair.id"
                class="flex flex-wrap items-end gap-2 rounded-2xl bg-white/70 p-2"
              >
                <label class="min-w-[8rem] flex-1">
                  <span class="mb-1 block text-xs font-semibold text-slate-500">Colonna A</span>
                  <input v-model="pair.left" class="fun-input" placeholder="Es. 2 + 3" />
                </label>
                <label class="min-w-[8rem] flex-1">
                  <span class="mb-1 block text-xs font-semibold text-slate-500">Colonna B</span>
                  <input v-model="pair.right" class="fun-input" placeholder="Es. 5" />
                </label>
                <GameButton
                  variant="danger"
                  size="sm"
                  type="button"
                  :disabled="form.matching.pairs.length === 1"
                  @click="removePair(index)"
                >
                  ✕
                </GameButton>
              </div>

              <GameButton variant="secondary" size="sm" type="button" @click="addPair">
                ＋ Aggiungi coppia
              </GameButton>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <label class="flex items-center gap-2">
                <input v-model="form.matching.shuffleRight" type="checkbox" class="fun-check" />
                <span class="font-semibold text-slate-700">Mescola la colonna B</span>
              </label>
              <label class="flex items-center gap-2">
                <input v-model="form.matching.showAnswerLines" type="checkbox" class="fun-check" />
                <span class="font-semibold text-slate-700">Spazio per la lettera</span>
              </label>
            </div>

            <div v-if="form.matching.shuffleRight">
              <span class="mb-1 block font-semibold text-slate-700">Seed mescolamento</span>
              <div class="flex items-center gap-2">
                <input v-model="form.matching.seed" type="number" class="fun-input" />
                <GameButton variant="secondary" type="button" @click="randomize('matching')">
                  🎲 Rigenera
                </GameButton>
              </div>
            </div>

            <p class="text-sm text-slate-500">
              Lo studente scrive la lettera corrispondente. Il mescolamento è stabile grazie al seed.
            </p>
          </div>

          <div v-else-if="form.type === 'cloze'" class="space-y-4">
            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Consegna</span>
              <input v-model="form.cloze.instruction" class="fun-input" />
            </label>

            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Testo con buchi</span>
              <textarea
                v-model="form.cloze.text"
                rows="6"
                class="fun-input font-mono text-base"
                placeholder="Il ___ è il pianeta su cui viviamo. La ___ è il suo satellite."
              ></textarea>
              <span class="mt-1 block text-xs text-slate-500">
                Usa <code class="rounded bg-slate-200 px-1">___</code> (tre underscore) per ogni
                buco. Buchi rilevati: <strong>{{ blankCount }}</strong>
              </span>
            </label>

            <label class="flex items-center gap-2">
              <input v-model="form.cloze.showWordBank" type="checkbox" class="fun-check" />
              <span class="font-semibold text-slate-700">Mostra il banco delle parole</span>
            </label>

            <label v-if="form.cloze.showWordBank" class="block">
              <span class="mb-1 block font-semibold text-slate-700">
                Parole del banco (separate da virgola)
              </span>
              <input v-model="form.cloze.wordBank" class="fun-input" placeholder="Sole, Luna, Terra" />
            </label>
          </div>

          <div v-else-if="form.type === 'true_false'" class="space-y-4">
            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Consegna</span>
              <input v-model="form.trueFalse.instruction" class="fun-input" />
            </label>

            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-slate-700">Affermazioni</span>
                <span class="text-xs text-slate-400">
                  {{ form.trueFalse.statements.length }}
                </span>
              </div>

              <div
                v-for="(statement, index) in form.trueFalse.statements"
                :key="statement.id"
                class="flex flex-wrap items-end gap-2 rounded-2xl bg-white/70 p-2"
              >
                <label class="min-w-[10rem] flex-1">
                  <span class="mb-1 block text-xs font-semibold text-slate-500">
                    Affermazione {{ index + 1 }}
                  </span>
                  <input
                    v-model="statement.text"
                    class="fun-input"
                    placeholder="Es. Il Sole è una stella."
                  />
                </label>
                <label class="block">
                  <span class="mb-1 block text-xs font-semibold text-slate-500">
                    Risposta corretta
                  </span>
                  <select v-model="statement.answer" class="fun-input">
                    <option value="">—</option>
                    <option value="true">Vero</option>
                    <option value="false">Falso</option>
                  </select>
                </label>
                <GameButton
                  variant="danger"
                  size="sm"
                  type="button"
                  :disabled="form.trueFalse.statements.length === 1"
                  @click="removeStatement(index)"
                >
                  ✕
                </GameButton>
              </div>

              <GameButton variant="secondary" size="sm" type="button" @click="addStatement">
                ＋ Aggiungi affermazione
              </GameButton>
            </div>

            <p class="text-sm text-slate-500">
              Per ora lo studente scrive V o F a testo libero; il campo “risposta corretta” servirà
              per la correzione automatica.
            </p>
          </div>

          <div v-else class="space-y-4">
            <label class="block">
              <span class="mb-1 block font-semibold text-slate-700">Consegna</span>
              <input v-model="form.open.instruction" class="fun-input" />
            </label>

            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="font-semibold text-slate-700">Domande</span>
                <span class="text-xs text-slate-400">{{ form.open.questions.length }}</span>
              </div>

              <div
                v-for="(question, index) in form.open.questions"
                :key="question.id"
                class="flex flex-wrap items-end gap-2 rounded-2xl bg-white/70 p-2"
              >
                <label class="min-w-[12rem] flex-1">
                  <span class="mb-1 block text-xs font-semibold text-slate-500">
                    Domanda {{ index + 1 }}
                  </span>
                  <input
                    v-model="question.text"
                    class="fun-input"
                    placeholder="Es. Descrivi il ciclo dell'acqua."
                  />
                </label>
                <label class="block">
                  <span class="mb-1 block text-xs font-semibold text-slate-500">Righe</span>
                  <select v-model.number="question.lines" class="fun-input">
                    <option :value="1">1</option>
                    <option :value="2">2</option>
                    <option :value="3">3</option>
                    <option :value="4">4</option>
                    <option :value="5">5</option>
                    <option :value="6">6</option>
                  </select>
                </label>
                <GameButton
                  variant="danger"
                  size="sm"
                  type="button"
                  :disabled="form.open.questions.length === 1"
                  @click="removeQuestion(index)"
                >
                  ✕
                </GameButton>
              </div>

              <GameButton variant="secondary" size="sm" type="button" @click="addQuestion">
                ＋ Aggiungi domanda
              </GameButton>
            </div>
          </div>
        </fieldset>

        <div class="flex justify-end gap-2">
          <RouterLink to="/schede">
            <GameButton variant="ghost" type="button">Annulla</GameButton>
          </RouterLink>
          <GameButton variant="primary" type="submit" :disabled="saving || unsupported">
            {{ saving ? 'Salvataggio…' : '💾 Salva attività' }}
          </GameButton>
        </div>
      </div>

      <aside class="xl:sticky xl:top-24 xl:self-start">
        <div class="rounded-4xl bg-white p-4 shadow-fun ring-1 ring-brand-100">
          <div class="mb-3 flex items-center justify-between gap-2">
            <h2 class="font-display text-lg font-bold text-brand-700">Anteprima</h2>
            <span
              class="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700"
            >
              {{ slotSize }}
            </span>
          </div>

          <div class="max-h-[70vh] overflow-auto rounded-2xl bg-slate-100 p-3">
            <div :style="previewOuterStyle" class="relative overflow-hidden">
              <div :style="previewInnerStyle" class="preview-slot">
                <ActivityRenderer :activity="previewActivity" />
              </div>
            </div>
          </div>

          <p class="mt-3 text-xs text-slate-400">
            Le risposte sono a testo libero. La correzione automatica verrà collegata al database in
            seguito.
          </p>
        </div>
      </aside>
    </form>
  </section>
</template>

<style scoped>
.preview-slot {
  box-sizing: border-box;
  padding: 1.5mm;
  border: 0.3mm solid #e2e8f0;
  border-radius: 2mm;
  background: #ffffff;
  overflow: hidden;
}
</style>
