<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  ACCESS_ROLES,
  ROLE_LABELS,
  type AccessRole,
  type GameAccessMap,
} from '@shared/roles'
import { adminApi } from '@/api/admin'
import GameButton from '@/components/ui/GameButton.vue'
import { GAMES } from '@/config/games'
import { subjectLabel } from '@/config/subjects'
import { useGameAccessStore } from '@/stores/gameAccess'

const gameAccess = useGameAccessStore()
const saved = ref<GameAccessMap>({})
const draft = ref<GameAccessMap>({})
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const notice = ref('')

const badgeClasses: Record<AccessRole, string> = {
  public: 'bg-fun-green/15 text-fun-green',
  registered: 'bg-brand-100 text-brand-700',
  premium: 'bg-fun-amber/15 text-fun-amber',
  admin: 'bg-fun-red/15 text-fun-red',
}

const counts = computed(() => {
  const result = Object.fromEntries(
    ACCESS_ROLES.map((level) => [level, 0]),
  ) as Record<AccessRole, number>
  for (const game of GAMES) result[draft.value[game.to] ?? 'public'] += 1
  return result
})

const dirty = computed(() =>
  GAMES.some((game) => draft.value[game.to] !== saved.value[game.to]),
)

function normalizeAccess(data: GameAccessMap): GameAccessMap {
  return Object.fromEntries(
    GAMES.map((game) => [game.to, data[game.to] ?? 'public']),
  ) as GameAccessMap
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await adminApi.getGameAccess()
    saved.value = normalizeAccess(data)
    draft.value = { ...saved.value }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di caricamento.'
  } finally {
    loading.value = false
  }
}

function applyLevel(gamePath: string, level: AccessRole) {
  draft.value[gamePath] = level
  notice.value = ''
}

function setVisibility(gamePath: string, level: AccessRole, event: Event) {
  const input = event.target as HTMLInputElement
  input.checked = true
  applyLevel(gamePath, level)
}

function onLevelChange(gamePath: string, event: Event) {
  applyLevel(gamePath, (event.target as HTMLSelectElement).value as AccessRole)
}

function reset() {
  draft.value = { ...saved.value }
  notice.value = ''
}

async function save() {
  saving.value = true
  error.value = ''
  notice.value = ''
  try {
    const updated = await adminApi.updateGameAccess(draft.value)
    saved.value = normalizeAccess(updated)
    draft.value = { ...saved.value }
    await gameAccess.load(true)
    notice.value = 'Visibilità aggiornata.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di salvataggio.'
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <header class="page-toolbar">
      <div class="min-w-0">
        <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-500">
          Amministrazione
        </p>
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          Visibilità dei giochi 🎮
        </h1>
        <p class="hidden truncate text-sm text-slate-500 lg:block">
          Scegli chi può vedere e aprire ogni gioco. Un solo livello per gioco.
        </p>
      </div>
      <div class="flex shrink-0 flex-wrap gap-2">
        <RouterLink to="/admin/utenti">
          <GameButton variant="ghost">👥 Utenti</GameButton>
        </RouterLink>
        <RouterLink to="/">
          <GameButton variant="ghost">Home</GameButton>
        </RouterLink>
      </div>
    </header>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>
    <p v-if="notice" class="mb-4 rounded-2xl bg-fun-green/10 p-3 text-fun-green">
      {{ notice }}
    </p>
    <p v-if="loading" class="text-slate-500">Caricamento…</p>

    <template v-else>
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          <span
            v-for="level in ACCESS_ROLES"
            :key="level"
            class="rounded-full px-3 py-1 text-sm font-semibold"
            :class="badgeClasses[level]"
          >
            {{ ROLE_LABELS[level] }} · {{ counts[level] }}
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          <GameButton variant="ghost" :disabled="!dirty || saving" @click="reset">
            Annulla modifiche
          </GameButton>
          <GameButton :disabled="!dirty || saving" @click="save">
            {{ saving ? 'Salvo…' : 'Salva visibilità' }}
          </GameButton>
        </div>
      </div>

      <div class="space-y-2 lg:hidden">
        <article
          v-for="game in GAMES"
          :key="game.to"
          class="app-card flex items-center gap-3 p-3"
        >
          <span class="text-2xl" aria-hidden="true">{{ game.emoji }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate font-display font-bold text-slate-700">{{ game.title }}</p>
            <p class="truncate text-xs text-slate-400">{{ subjectLabel(game.subject) }}</p>
          </div>
          <select
            :value="draft[game.to] ?? 'public'"
            class="min-h-[2.5rem] shrink-0 rounded-xl border-2 border-brand-100 bg-white px-2 py-1 text-xs font-bold text-slate-600 outline-none focus:border-brand-500"
            :aria-label="`Visibilità di ${game.title}`"
            @change="onLevelChange(game.to, $event)"
          >
            <option v-for="level in ACCESS_ROLES" :key="level" :value="level">
              {{ ROLE_LABELS[level] }}
            </option>
          </select>
        </article>
      </div>

      <div
        class="hidden w-full min-w-0 max-w-full overflow-x-auto rounded-3xl bg-white shadow-fun ring-1 ring-brand-100 lg:block"
      >
        <table class="w-full min-w-[760px] text-left">
          <thead>
            <tr class="border-b border-brand-100 text-xs uppercase tracking-wide text-slate-400">
              <th class="px-4 py-3">Gioco</th>
              <th
                v-for="level in ACCESS_ROLES"
                :key="level"
                class="px-3 py-3 text-center"
              >
                {{ ROLE_LABELS[level] }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="game in GAMES"
              :key="game.to"
              class="border-b border-brand-50 last:border-0 hover:bg-brand-50/40"
            >
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <span class="text-2xl" aria-hidden="true">{{ game.emoji }}</span>
                  <div class="min-w-0">
                    <p class="font-display font-bold text-slate-700">{{ game.title }}</p>
                    <p class="truncate text-xs text-slate-400">
                      {{ subjectLabel(game.subject) }} · {{ game.to }}
                    </p>
                  </div>
                </div>
              </td>
              <td
                v-for="level in ACCESS_ROLES"
                :key="level"
                class="px-3 py-3 text-center"
              >
                <label
                  class="inline-flex cursor-pointer items-center justify-center rounded-xl p-2 hover:bg-brand-50"
                >
                  <input
                    type="checkbox"
                    class="h-5 w-5 cursor-pointer accent-brand-600"
                    :name="`access-${game.to}`"
                    :checked="(draft[game.to] ?? 'public') === level"
                    @change="setVisibility(game.to, level, $event)"
                  />
                  <span class="sr-only">
                    {{ game.title }}: {{ ROLE_LABELS[level] }}
                  </span>
                </label>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="mt-3 text-xs leading-relaxed text-slate-400">
        Le impostazioni non salvate restano solo in questa pagina. Gli amministratori possono
        sempre vedere e aprire tutti i giochi.
      </p>
    </template>
  </section>
</template>
