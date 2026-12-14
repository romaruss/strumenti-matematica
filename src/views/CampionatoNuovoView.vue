<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  MANUAL_GAME_KEY,
  type Classroom,
  type GameAssignmentMode,
  type MatchMode,
  type TournamentFormat,
} from '@shared/tournament'
import { classroomApi, tournamentsApi } from '@/api/tournaments'
import TournamentGameConfigDialog from '@/components/campionato/TournamentGameConfigDialog.vue'
import GameButton from '@/components/ui/GameButton.vue'
import {
  snapshotGameConfig,
  TOURNAMENT_GAMES,
  type TournamentGameDefinition,
} from '@/config/tournamentGames'
import { useGameAccessStore } from '@/stores/gameAccess'

const router = useRouter()
const gameAccess = useGameAccessStore()
const classes = ref<Classroom[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const step = ref(0)
const configGame = ref<TournamentGameDefinition | null>(null)
const steps = ['Dati', 'Giochi', 'Riepilogo']

const form = reactive({
  name: '',
  classId: '',
  format: 'round_robin' as TournamentFormat,
  legs: 1 as 1 | 2,
  matchMode: 'turns' as MatchMode,
  gameAssignment: 'per_match' as GameAssignmentMode,
  groupCount: 2,
  qualifiersPerGroup: 2,
  gameKeys: [] as string[],
})

const manualMode = computed(() => form.gameKeys.includes(MANUAL_GAME_KEY))
const selectedClass = computed(() => classes.value.find((item) => item.id === form.classId) ?? null)
const studentCount = computed(() => selectedClass.value?.students.length ?? 0)
const maxGroups = computed(() => Math.max(2, Math.min(8, Math.floor(studentCount.value / 2))))
const maxQualifiers = computed(() =>
  Math.max(1, Math.min(4, Math.floor(studentCount.value / Math.max(2, form.groupCount)))),
)

const availableGames = computed(() =>
  TOURNAMENT_GAMES.filter(
    (game) =>
      gameAccess.canAccessGame(game.key) &&
      (form.matchMode === 'turns' || game.supportsDuel),
  ),
)

const selectedGames = computed(() =>
  form.gameKeys
    .map((key) => TOURNAMENT_GAMES.find((game) => game.key === key))
    .filter((game): game is TournamentGameDefinition => Boolean(game)),
)

const configuredGames = computed(() => selectedGames.value.filter((game) => game.storageKey))

const formatLabels: Record<TournamentFormat, string> = {
  round_robin: 'Tutti contro tutti',
  knockout: 'Eliminazione diretta',
  groups_knockout: 'Gironi + eliminazione',
}

watch(
  () => form.matchMode,
  () => {
    form.gameKeys = form.gameKeys.filter(
      (key) => TOURNAMENT_GAMES.find((game) => game.key === key && game.supportsDuel) !== undefined,
    )
  },
)

watch(
  () => studentCount.value,
  () => {
    form.groupCount = Math.min(form.groupCount, maxGroups.value)
    form.qualifiersPerGroup = Math.min(form.qualifiersPerGroup, maxQualifiers.value)
  },
)

watch(
  () => form.groupCount,
  () => {
    form.qualifiersPerGroup = Math.min(form.qualifiersPerGroup, maxQualifiers.value)
  },
)

function toggleGame(key: string) {
  if (key === MANUAL_GAME_KEY) {
    form.gameKeys = manualMode.value ? [] : [MANUAL_GAME_KEY]
    return
  }

  form.gameKeys = form.gameKeys.filter((item) => item !== MANUAL_GAME_KEY)
  const index = form.gameKeys.indexOf(key)
  if (index >= 0) form.gameKeys.splice(index, 1)
  else form.gameKeys.push(key)
}

function isSelected(key: string) {
  return form.gameKeys.includes(key)
}

function openGameConfig(game: TournamentGameDefinition) {
  configGame.value = game
}

function goNext() {
  error.value = ''
  if (step.value === 0) {
    if (!form.name.trim()) {
      error.value = 'Dai un nome al campionato.'
      return
    }
    if (!form.classId) {
      error.value = 'Scegli una classe.'
      return
    }
    if (studentCount.value < 2) {
      error.value = 'La classe deve avere almeno due alunni.'
      return
    }
  }
  if (step.value === 1 && !form.gameKeys.length) {
    error.value = 'Scegli almeno un gioco.'
    return
  }
  step.value = Math.min(steps.length - 1, step.value + 1)
}

function goBack() {
  error.value = ''
  step.value = Math.max(0, step.value - 1)
}

async function load() {
  loading.value = true
  error.value = ''
  void gameAccess.load()
  try {
    classes.value = await classroomApi.list()
    if (classes.value.length === 1) {
      form.classId = classes.value[0].id
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile caricare le classi.'
  } finally {
    loading.value = false
  }
}

async function submit() {
  error.value = ''
  if (!form.name.trim()) {
    error.value = 'Dai un nome al campionato.'
    return
  }
  if (!form.classId) {
    error.value = 'Scegli una classe.'
    return
  }
  if (studentCount.value < 2) {
    error.value = 'La classe deve avere almeno due alunni.'
    return
  }
  if (!form.gameKeys.length) {
    error.value = 'Scegli almeno un gioco.'
    return
  }
  if (form.format === 'groups_knockout') {
    if (form.groupCount * 2 > studentCount.value) {
      error.value = 'Servono almeno due alunni per ogni girone.'
      return
    }
    if (Math.floor(studentCount.value / form.groupCount) < form.qualifiersPerGroup) {
      error.value = 'Troppi qualificati per la dimensione dei gironi.'
      return
    }
  }

  saving.value = true
  try {
    const gameConfigs = Object.fromEntries(
      form.gameKeys.map((key) => [key, snapshotGameConfig(key)]),
    )
    const tournament = await tournamentsApi.create({
      name: form.name.trim(),
      classId: form.classId,
      gameKeys: form.gameKeys,
      settings: {
        format: form.format,
        legs: form.format === 'knockout' ? 1 : form.legs,
        matchMode: form.matchMode,
        gameAssignment: manualMode.value ? 'per_match' : form.gameAssignment,
        ...(form.format === 'groups_knockout'
          ? {
              groupCount: form.groupCount,
              qualifiersPerGroup: form.qualifiersPerGroup,
            }
          : {}),
      },
      gameConfigs,
    })
    await router.push({ name: 'campionato-dettaglio', params: { id: tournament.id } })
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile creare il campionato.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <header class="mb-3">
      <RouterLink to="/campionati" class="text-sm font-semibold text-brand-600 hover:underline">
        Torna ai campionati
      </RouterLink>
      <h1 class="mt-1 truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
        Nuovo campionato 🏆
      </h1>
      <div class="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
        <ol class="no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-0.5">
          <li v-for="(label, index) in steps" :key="label">
            <button
              type="button"
              class="app-chip whitespace-nowrap"
              :class="step === index ? 'app-chip--active' : index < step ? 'opacity-70' : ''"
              @click="step = index"
            >
              <span aria-hidden="true">{{ index < step ? '✓' : index + 1 }}</span>
              {{ label }}
            </button>
          </li>
        </ol>
        <div class="flex shrink-0 justify-end gap-1.5">
          <GameButton v-if="step > 0" variant="secondary" size="sm" @click="goBack">
            Indietro
          </GameButton>
          <GameButton v-if="step < 2" size="sm" @click="goNext">Avanti</GameButton>
          <GameButton v-else size="sm" :disabled="saving" @click="submit">
            {{ saving ? 'Creo…' : 'Crea' }}
          </GameButton>
        </div>
      </div>
    </header>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 font-semibold text-fun-red">
      {{ error }}
    </p>

    <p v-if="loading" class="text-slate-500">Caricamento classi…</p>

    <div
      v-else-if="!classes.length"
      class="rounded-3xl bg-white p-8 text-center shadow-fun ring-1 ring-brand-100"
    >
      <p class="text-5xl">📋</p>
      <p class="mt-3 font-display text-2xl font-bold text-slate-700">Serve prima una classe</p>
      <p class="mt-1 text-slate-500">Crea l'elenco degli alunni, poi torna qui.</p>
      <RouterLink to="/classi" class="mt-5 inline-block">
        <GameButton>Crea una classe</GameButton>
      </RouterLink>
    </div>

    <form v-else @submit.prevent="submit">
      <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div class="space-y-4">
          <section v-show="step === 0" class="app-card p-4 sm:p-5">
          <h2 class="font-display text-xl font-bold text-brand-700">Dati principali</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <label class="block text-sm font-semibold text-slate-600">
              Nome campionato
              <input
                v-model="form.name"
                class="fun-input mt-1"
                placeholder="es. Torneo di primavera"
              />
            </label>
            <label class="block text-sm font-semibold text-slate-600">
              Classe
              <select v-model="form.classId" class="fun-input mt-1">
                <option value="">Scegli una classe</option>
                <option v-for="classroom in classes" :key="classroom.id" :value="classroom.id">
                  {{ classroom.name }} ({{ classroom.students.length }} alunni)
                </option>
              </select>
            </label>
          </div>
          <div class="mt-4 grid gap-4 sm:grid-cols-3">
            <label class="block text-sm font-semibold text-slate-600">
              Formato
              <select v-model="form.format" class="fun-input mt-1">
                <option v-for="(label, value) in formatLabels" :key="value" :value="value">
                  {{ label }}
                </option>
              </select>
            </label>
            <label
              v-if="form.format !== 'knockout'"
              class="block text-sm font-semibold text-slate-600"
            >
              Andata / ritorno
              <select v-model.number="form.legs" class="fun-input mt-1">
                <option :value="1">Solo andata</option>
                <option :value="2">Andata e ritorno</option>
              </select>
            </label>
            <label class="block text-sm font-semibold text-slate-600">
              Modalità partita
              <select v-model="form.matchMode" class="fun-input mt-1">
                <option value="turns">Due turni sullo stesso dispositivo</option>
                <option value="duel">Sfida locale a 2 giocatori</option>
              </select>
            </label>
          </div>

          <div v-if="form.format === 'groups_knockout'" class="mt-4 grid gap-4 sm:grid-cols-2">
            <label class="block text-sm font-semibold text-slate-600">
              Numero gironi
              <select v-model.number="form.groupCount" class="fun-input mt-1">
                <option v-for="count in maxGroups" :key="count" :value="count">{{ count }}</option>
              </select>
            </label>
            <label class="block text-sm font-semibold text-slate-600">
              Qualificati per girone
              <select v-model.number="form.qualifiersPerGroup" class="fun-input mt-1">
                <option v-for="count in maxQualifiers" :key="count" :value="count">
                  {{ count }}
                </option>
              </select>
            </label>
          </div>

          <label v-if="!manualMode" class="mt-4 block text-sm font-semibold text-slate-600">
            Assegnazione giochi
            <select v-model="form.gameAssignment" class="fun-input mt-1">
              <option value="per_match">Un gioco casuale per partita</option>
              <option value="per_round">Un gioco casuale per turno</option>
              <option value="all_games">Tutti i giochi scelti, con punteggi sommati</option>
            </select>
          </label>
          <p
            v-else
            class="mt-4 rounded-2xl bg-brand-50 p-3 text-sm font-semibold text-brand-700"
          >
            Nel torneo manuale scegli il gioco o inserisci il risultato partita per partita.
          </p>
        </section>

        <section v-show="step === 1" class="app-card p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="font-display text-lg font-bold text-brand-700 sm:text-xl">
              Giochi del campionato
            </h2>
            <span class="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
              {{ form.gameKeys.length }} scelti
            </span>
          </div>
          <p class="mt-1 text-sm text-slate-500">
            I quiz del catalogo sono disponibili solo con la modalità a due turni.
          </p>

          <div class="mt-4 grid gap-2 sm:grid-cols-2">
            <button
              v-for="game in availableGames"
              :key="game.key"
              type="button"
              class="flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition"
              :class="[
                isSelected(game.key)
                  ? 'border-brand-400 bg-brand-50'
                  : 'border-slate-100 bg-white hover:border-brand-200',
                game.key === MANUAL_GAME_KEY ? 'sm:col-span-2' : '',
              ]"
              @click="toggleGame(game.key)"
            >
              <span class="text-2xl">{{ game.emoji }}</span>
              <span class="min-w-0">
                <span class="block font-semibold text-slate-700">{{ game.title }}</span>
                <span class="block truncate text-sm text-slate-500">{{ game.description }}</span>
              </span>
              <span
                class="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                :class="
                  isSelected(game.key)
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-400'
                "
              >
                {{ isSelected(game.key) ? '✓' : '+' }}
              </span>
            </button>
          </div>
        </section>
      </div>

      <aside
        class="app-card h-fit space-y-4 p-4 sm:p-5"
        :class="step === 2 ? 'block' : 'hidden lg:block'"
      >
        <h2 class="font-display text-lg font-bold text-brand-700 sm:text-xl">Riepilogo</h2>
        <dl class="space-y-2 text-sm">
          <div class="flex justify-between gap-2">
            <dt class="text-slate-500">Classe</dt>
            <dd class="text-right font-semibold text-slate-700">
              {{ selectedClass?.name ?? '—' }}
            </dd>
          </div>
          <div class="flex justify-between gap-2">
            <dt class="text-slate-500">Alunni</dt>
            <dd class="font-semibold text-slate-700">{{ studentCount }}</dd>
          </div>
          <div class="flex justify-between gap-2">
            <dt class="text-slate-500">Formato</dt>
            <dd class="text-right font-semibold text-slate-700">
              {{ formatLabels[form.format] }}
            </dd>
          </div>
          <div class="flex justify-between gap-2">
            <dt class="text-slate-500">Modalità</dt>
            <dd class="text-right font-semibold text-slate-700">
              {{ form.matchMode === 'duel' ? 'Sfida a 2' : 'Due turni' }}
            </dd>
          </div>
          <div class="flex justify-between gap-2">
            <dt class="text-slate-500">Giochi</dt>
            <dd class="font-semibold text-slate-700">
              {{ manualMode ? 'Scelti partita per partita' : form.gameKeys.length }}
            </dd>
          </div>
        </dl>

        <div v-if="configuredGames.length" class="rounded-2xl bg-brand-50 p-3 text-sm">
          <p class="font-semibold text-brand-700">Impostazioni giochi</p>
          <p class="mt-1 text-slate-500">
            Al salvataggio vengono congelate le impostazioni attuali di {{ configuredGames.length }}
            giochi.
          </p>
          <ul class="mt-2 space-y-1">
            <li v-for="game in configuredGames" :key="game.key">
              <button
                type="button"
                class="text-left font-semibold text-brand-600 hover:underline"
                @click="openGameConfig(game)"
              >
                {{ game.emoji }} Configura {{ game.title }}
              </button>
            </li>
          </ul>
        </div>

      </aside>
      </div>

      <div class="sticky bottom-0 z-20 -mx-3 mt-4 flex flex-wrap items-center gap-2 border-t border-white/60 bg-[#f7f5ff]/95 px-3 py-2.5 backdrop-blur sm:-mx-5 sm:px-5 lg:hidden">
        <GameButton v-if="step > 0" variant="secondary" class="mr-auto" @click="goBack">
          Indietro
        </GameButton>
        <GameButton v-if="step < 2" @click="goNext">Avanti</GameButton>
        <GameButton v-else type="submit" :disabled="saving">
          {{ saving ? 'Creazione…' : 'Crea campionato' }}
        </GameButton>
      </div>
    </form>

    <TournamentGameConfigDialog
      :open="configGame !== null"
      :game="configGame"
      @close="configGame = null"
    />
  </section>
</template>
