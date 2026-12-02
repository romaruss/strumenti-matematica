<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { ActivityMetadata } from '@shared/schema'
import {
  canvaApi,
  type CanvaDesign,
  type CanvaImportResult,
  type CanvaStatus,
} from '@/api/canva'
import GameButton from '@/components/ui/GameButton.vue'

const route = useRoute()
const router = useRouter()

const status = ref<CanvaStatus | null>(null)
const loadingStatus = ref(true)
const error = ref('')
const notice = ref('')

const designs = ref<CanvaDesign[]>([])
const continuation = ref<string | undefined>()
const loadingDesigns = ref(false)
const search = ref('')
const selected = ref<CanvaDesign | null>(null)
const importing = ref(false)
const result = ref<CanvaImportResult | null>(null)
const adminTokenInput = ref('')

const importForm = reactive({
  title: '',
  format: 'png' as 'png' | 'pdf',
  subject: 'altro' as ActivityMetadata['subject'],
  grades: [1] as number[],
  tags: 'canva',
})

const gradeOptions = [1, 2, 3, 4, 5]
const canConnect = computed(() => status.value?.configured === true)
const isConnected = computed(() => status.value?.connected === true)

async function loadStatus() {
  loadingStatus.value = true
  error.value = ''
  try {
    status.value = await canvaApi.status()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di connessione al server'
  } finally {
    loadingStatus.value = false
  }
}

async function saveAdminToken() {
  const token = adminTokenInput.value.trim()
  if (!token) {
    error.value = 'Inserisci il token amministratore.'
    return
  }

  canvaApi.setAdminToken(token)
  await loadStatus()

  if (!status.value?.authorized) {
    canvaApi.setAdminToken('')
    error.value = 'Token amministratore non valido.'
    return
  }

  adminTokenInput.value = ''
  notice.value = 'Accesso Canva sbloccato.'
  if (isConnected.value) await loadDesigns(true)
}

async function loadDesigns(reset = false) {
  if (!isConnected.value) return

  if (reset) {
    designs.value = []
    continuation.value = undefined
  }

  loadingDesigns.value = true
  error.value = ''
  try {
    const data = await canvaApi.listDesigns(search.value, reset ? undefined : continuation.value)
    designs.value = reset ? data.items : [...designs.value, ...data.items]
    continuation.value = data.continuation
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore nel caricamento dei design'
  } finally {
    loadingDesigns.value = false
  }
}

async function connect() {
  error.value = ''
  try {
    const { authorizationUrl } = await canvaApi.connect()
    window.location.href = authorizationUrl
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile avviare il collegamento'
  }
}

async function disconnect() {
  if (!window.confirm('Scollegare l’account Canva da questo sito?')) return

  error.value = ''
  try {
    await canvaApi.disconnect()
    if (status.value) status.value = { ...status.value, connected: false }
    designs.value = []
    continuation.value = undefined
    selected.value = null
    result.value = null
    notice.value = 'Account Canva scollegato.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore durante lo scollegamento'
  }
}

function selectDesign(design: CanvaDesign) {
  selected.value = design
  importForm.title = design.title
  importForm.format = 'png'
  result.value = null
  error.value = ''
  notice.value = ''
}

function clearSelection() {
  selected.value = null
  result.value = null
  error.value = ''
  notice.value = ''
}

async function importDesign() {
  if (!selected.value) return
  if (importForm.grades.length === 0) {
    error.value = 'Seleziona almeno una classe.'
    return
  }

  importing.value = true
  error.value = ''
  notice.value = ''
  result.value = null

  try {
    const imported = await canvaApi.importDesign({
      designId: selected.value.id,
      title: importForm.title.trim() || selected.value.title,
      format: importForm.format,
      subject: importForm.subject,
      grade: [...importForm.grades].sort((a, b) => a - b),
      tags: importForm.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    })

    result.value = imported
    notice.value = `Import completato: ${imported.activities.length} ${
      imported.activities.length === 1 ? 'attività creata' : 'attività create'
    }.`
    if (imported.pdfAsset) {
      notice.value += ' Il PDF è disponibile come allegato; per la stampa è consigliato PNG.'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Importazione Canva non riuscita'
  } finally {
    importing.value = false
  }
}

function formatDate(value?: string) {
  if (!value) return ''
  return new Date(value).toLocaleString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

onMounted(async () => {
  const canvaResult = route.query.canva
  const message = route.query.message
  let initialError = ''

  if (canvaResult === 'connected') {
    notice.value = 'Account Canva collegato con successo.'
  } else if (canvaResult === 'error') {
    initialError =
      typeof message === 'string' ? message : 'Collegamento Canva non riuscito.'
  }

  if (canvaResult) {
    await router.replace({ name: 'canva-import' })
  }

  await loadStatus()
  if (initialError && status.value) error.value = initialError
  if (isConnected.value && status.value?.authorized) await loadDesigns(true)
})
</script>

<template>
  <section class="page-wrap">
    <header class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-4xl font-bold text-brand-700">Importa da Canva 🎨</h1>
        <p class="mt-1 text-lg text-slate-500">
          Collega il tuo account e porta i design Canva dentro le schede didattiche.
        </p>
      </div>
      <RouterLink to="/schede">
        <GameButton variant="ghost">← Torna alle schede</GameButton>
      </RouterLink>
    </header>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>
    <p v-if="notice" class="mb-4 rounded-2xl bg-fun-green/10 p-3 text-fun-green">
      {{ notice }}
    </p>

    <p v-if="loadingStatus" class="text-slate-500">Verifica del collegamento Canva…</p>

    <template v-else-if="status">
      <div
        v-if="status.authRequired && !status.authorized"
        class="rounded-3xl bg-white p-6 shadow-fun ring-1 ring-brand-100"
      >
        <h2 class="text-2xl font-bold text-brand-700">Accesso protetto</h2>
        <p class="mt-2 text-slate-600">
          Questo sito richiede un token amministratore per usare Canva. Inserisci il valore di
          <code class="rounded bg-slate-100 px-1">CANVA_ADMIN_TOKEN</code> configurato sul server.
        </p>
        <form class="mt-4 flex flex-wrap gap-2" @submit.prevent="saveAdminToken">
          <input
            v-model="adminTokenInput"
            type="password"
            class="fun-input min-w-[12rem] flex-1"
            placeholder="Token amministratore"
            autocomplete="current-password"
          />
          <GameButton variant="primary" type="submit">Sblocca</GameButton>
        </form>
      </div>

      <div
        v-else-if="!status.configured"
        class="rounded-3xl bg-white p-6 shadow-fun ring-1 ring-brand-100"
      >
        <h2 class="text-2xl font-bold text-brand-700">Canva non configurato</h2>
        <p class="mt-2 text-slate-600">
          Per collegare Canva devi creare un’integrazione nel Canva Developer Portal e aggiungere
          queste variabili al file <code class="rounded bg-slate-100 px-1">.env</code> del server:
        </p>
        <pre class="mt-3 overflow-auto rounded-2xl bg-slate-900 p-4 text-sm text-slate-100">CANVA_CLIENT_ID=il_tuo_client_id
CANVA_CLIENT_SECRET=il_tuo_client_secret
APP_BASE_URL={{ status.appBaseUrl }}</pre>
        <p class="mt-3 text-sm text-slate-600">
          Redirect URL da autorizzare in Canva:
          <code class="rounded bg-slate-100 px-1">{{ status.redirectUri }}</code>
        </p>
        <p class="mt-2 text-sm text-slate-500">
          Dopo aver salvato le variabili, riavvia il container. Le credenziali restano solo sul
          server e non vengono mai esposte al browser.
        </p>
      </div>

      <div
        v-else-if="!status.connected"
        class="rounded-3xl bg-white p-6 shadow-fun ring-1 ring-brand-100"
      >
        <h2 class="text-2xl font-bold text-brand-700">Collega il tuo account Canva</h2>
        <p class="mt-2 text-slate-600">
          Autorizzerai questo sito a leggere i tuoi design e a esportarli. Potrai scollegare
          l’account in qualsiasi momento.
        </p>
        <div class="mt-4">
          <GameButton variant="primary" :disabled="!canConnect" @click="connect">
            🔗 Collega Canva
          </GameButton>
        </div>
        <p class="mt-3 text-sm text-slate-500">
          Redirect URL: <code class="rounded bg-slate-100 px-1">{{ status.redirectUri }}</code>
        </p>
      </div>

      <template v-else>
        <div
          class="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100"
        >
          <p class="font-semibold text-fun-green">✅ Account Canva collegato</p>
          <GameButton variant="ghost" size="sm" @click="disconnect">Scollega</GameButton>
        </div>

        <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div class="space-y-4">
            <form class="flex flex-wrap gap-2" @submit.prevent="loadDesigns(true)">
              <input
                v-model="search"
                class="fun-input min-w-[12rem] flex-1"
                placeholder="Cerca nei tuoi design Canva…"
              />
              <GameButton variant="secondary" type="submit" :disabled="loadingDesigns">
                Cerca
              </GameButton>
            </form>

            <p v-if="loadingDesigns && designs.length === 0" class="text-slate-500">
              Caricamento design da Canva…
            </p>
            <p v-else-if="designs.length === 0" class="text-slate-500">
              Nessun design trovato. Prova a cambiare la ricerca.
            </p>

            <div v-else class="grid gap-4 sm:grid-cols-2">
              <button
                v-for="design in designs"
                :key="design.id"
                type="button"
                class="overflow-hidden rounded-3xl border-2 bg-white text-left shadow-fun transition"
                :class="
                  selected?.id === design.id
                    ? 'border-brand-500 ring-2 ring-brand-200'
                    : 'border-slate-100 hover:border-brand-200'
                "
                @click="selectDesign(design)"
              >
                <img
                  v-if="design.thumbnailUrl"
                  :src="design.thumbnailUrl"
                  :alt="design.title"
                  class="h-36 w-full bg-slate-100 object-cover"
                  loading="lazy"
                />
                <div
                  v-else
                  class="flex h-36 items-center justify-center bg-brand-50 text-4xl"
                >
                  🎨
                </div>
                <div class="p-3">
                  <p class="truncate font-bold text-slate-800">{{ design.title }}</p>
                  <p class="text-xs text-slate-400">
                    {{ design.pageCount ?? 1 }}
                    {{ (design.pageCount ?? 1) === 1 ? 'pagina' : 'pagine' }}
                    <span v-if="design.updatedAt"> · {{ formatDate(design.updatedAt) }}</span>
                  </p>
                </div>
              </button>
            </div>

            <GameButton
              v-if="continuation"
              variant="secondary"
              :disabled="loadingDesigns"
              @click="loadDesigns(false)"
            >
              {{ loadingDesigns ? 'Caricamento…' : 'Carica altri design' }}
            </GameButton>
          </div>

          <aside class="space-y-4 xl:sticky xl:top-24 xl:self-start">
            <div
              v-if="!selected"
              class="rounded-3xl bg-white p-5 text-sm text-slate-500 shadow-fun ring-1 ring-brand-100"
            >
              Seleziona un design per importarlo come pagina A4.
            </div>

            <div
              v-else
              class="space-y-4 rounded-3xl bg-white p-5 shadow-fun ring-1 ring-brand-100"
            >
              <div>
                <p class="text-xs font-bold uppercase tracking-wide text-brand-500">Design scelto</p>
                <h2 class="text-lg font-bold text-slate-800">{{ selected.title }}</h2>
              </div>

              <label class="block">
                <span class="mb-1 block font-semibold text-slate-700">Titolo attività</span>
                <input v-model="importForm.title" class="fun-input" maxlength="120" />
              </label>

              <label class="block">
                <span class="mb-1 block font-semibold text-slate-700">Formato</span>
                <select v-model="importForm.format" class="fun-input">
                  <option value="png">PNG — consigliato per la stampa</option>
                  <option value="pdf">PDF — convertito in PNG per la stampa</option>
                </select>
              </label>

              <label class="block">
                <span class="mb-1 block font-semibold text-slate-700">Materia</span>
                <select v-model="importForm.subject" class="fun-input">
                  <option value="matematica">Matematica</option>
                  <option value="italiano">Italiano</option>
                  <option value="scienze">Scienze</option>
                  <option value="coding">Coding</option>
                  <option value="logica">Logica</option>
                  <option value="altro">Altro</option>
                </select>
              </label>

              <div>
                <span class="mb-1 block font-semibold text-slate-700">Classi</span>
                <div class="flex flex-wrap gap-2">
                  <label
                    v-for="grade in gradeOptions"
                    :key="grade"
                    class="flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-50 px-2.5 py-1.5"
                  >
                    <input v-model="importForm.grades" type="checkbox" class="fun-check" :value="grade" />
                    <span class="text-sm font-semibold text-slate-700">{{ grade }}ª</span>
                  </label>
                </div>
              </div>

              <label class="block">
                <span class="mb-1 block font-semibold text-slate-700">Tag (separati da virgola)</span>
                <input v-model="importForm.tags" class="fun-input" placeholder="canva, schede" />
              </label>

              <GameButton
                variant="primary"
                block
                :disabled="importing"
                @click="importDesign"
              >
                {{ importing ? 'Importazione in corso…' : '⬇ Importa nelle schede' }}
              </GameButton>

              <p class="text-xs text-slate-400">
                Canva esporta il design e il server scarica le pagine. L’operazione può richiedere
                qualche secondo.
              </p>
            </div>

            <div
              v-if="result"
              class="space-y-3 rounded-3xl bg-fun-green/10 p-5 ring-1 ring-fun-green/30"
            >
              <h3 class="font-display text-lg font-bold text-fun-green">Import completato</h3>
              <p class="text-sm text-slate-600">
                {{ result.activities.length }}
                {{ result.activities.length === 1 ? 'attività creata' : 'attività create' }} nel
                catalogo.
              </p>
              <a
                v-if="result.pdfAsset"
                :href="result.pdfAsset.url"
                target="_blank"
                rel="noopener"
                class="block text-sm font-bold text-brand-700 underline"
              >
                Scarica il PDF originale
              </a>
              <RouterLink to="/schede">
                <GameButton variant="primary" block>Vai al catalogo</GameButton>
              </RouterLink>
              <GameButton variant="secondary" block @click="clearSelection">
                Importa un altro design
              </GameButton>
            </div>
          </aside>
        </div>
      </template>
    </template>
  </section>
</template>
