<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  MANUAL_GAME_KEY,
  computeEliminated,
  computeGroupStandings,
  computeStandings,
  type Tournament,
  type TournamentMatch,
} from '@shared/tournament';
import { tournamentsApi } from '@/api/tournaments';
import GamePickerDialog from '@/components/campionato/GamePickerDialog.vue';
import MatchCard from '@/components/campionato/MatchCard.vue';
import StandingsTable from '@/components/campionato/StandingsTable.vue';
import GameButton from '@/components/ui/GameButton.vue';
import {
  applyTournamentGameOverride,
  isManualTournament,
  TOURNAMENT_GAMES,
} from '@/config/tournamentGames';
import { useGameAccessStore } from '@/stores/gameAccess';

const route = useRoute();
const router = useRouter();
const tournament = ref<Tournament | null>(null);
const loading = ref(true);
const error = ref('');
const busyMatch = ref<string | null>(null);
const gameAccess = useGameAccessStore();
const gamePicker = ref<{ matchId: string; gameIndex: number } | null>(null);
const pickerBusy = ref(false);
let pollTimer: ReturnType<typeof setInterval> | null = null;

const pickerGames = computed(() => {
  const matchMode = tournament.value?.settings.matchMode ?? 'turns';
  return TOURNAMENT_GAMES.filter(
    (game) =>
      game.key !== MANUAL_GAME_KEY &&
      gameAccess.canAccessGame(game.key) &&
      (matchMode === 'turns' || game.supportsDuel),
  );
});

const formatLabels: Record<string, string> = {
  round_robin: 'Tutti contro tutti',
  knockout: 'Eliminazione diretta',
  groups_knockout: 'Gironi + eliminazione',
};
const assignmentLabels: Record<string, string> = {
  per_match: 'Un gioco per partita',
  per_round: 'Un gioco per turno',
  all_games: 'Tutti i giochi',
};

const championName = computed(() => {
  if (!tournament.value?.championId) return null;
  return (
    tournament.value.participants.find((item) => item.id === tournament.value?.championId)?.name ??
    null
  );
});

const manualTournament = computed(() =>
  tournament.value ? isManualTournament(tournament.value) : false,
);
const matchesPlayed = computed(
  () => tournament.value?.matches.filter((match) => match.status === 'played').length ?? 0,
);
const matchesTotal = computed(
  () => tournament.value?.matches.filter((match) => match.status !== 'bye').length ?? 0,
);
const progress = computed(() =>
  matchesTotal.value ? Math.round((matchesPlayed.value / matchesTotal.value) * 100) : 0,
);

const leagueStandings = computed(() => {
  if (!tournament.value) return [];
  return computeStandings(tournament.value.participants, tournament.value.matches, {
    stage: 'league',
  });
});

const groupCount = computed(() => tournament.value?.settings.groupCount ?? 2);
const groupSections = computed(() => {
  if (!tournament.value) return [];
  return computeGroupStandings(tournament.value, groupCount.value).map((group) => ({
    ...group,
    rounds: roundsFor(
      tournament.value?.matches.filter(
        (match) => match.stage === 'group' && match.group === group.group,
      ) ?? [],
    ),
  }));
});

const leagueRounds = computed(() =>
  roundsFor(tournament.value?.matches.filter((match) => match.stage === 'league') ?? []),
);

const maxKnockoutRound = computed(() => {
  const rounds =
    tournament.value?.matches
      .filter((match) => match.stage === 'knockout')
      .map((match) => match.round) ?? [];
  return rounds.length ? Math.max(...rounds) : 0;
});

const knockoutRounds = computed(() =>
  roundsFor(tournament.value?.matches.filter((match) => match.stage === 'knockout') ?? []),
);

const eliminated = computed(() => (tournament.value ? computeEliminated(tournament.value) : []));

type DetailTab = 'standings' | 'matches' | 'bracket';
const activeTab = ref<DetailTab>('matches');

const tabs = computed<{ key: DetailTab; label: string }[]>(() => {
  const format = tournament.value?.settings.format;
  if (format === 'groups_knockout') {
    return [
      { key: 'standings', label: 'Gironi' },
      { key: 'matches', label: 'Partite' },
      { key: 'bracket', label: 'Fase finale' },
    ];
  }
  if (format === 'knockout') return [{ key: 'bracket', label: 'Tabellone' }];
  return [
    { key: 'standings', label: 'Classifica' },
    { key: 'matches', label: 'Partite' },
  ];
});

watch(
  tabs,
  (list) => {
    if (list.length && !list.some((tab) => tab.key === activeTab.value)) {
      activeTab.value = list[0].key;
    }
  },
  { immediate: true },
);

function roundsFor(matches: TournamentMatch[]) {
  const map = new Map<number, TournamentMatch[]>();
  for (const match of matches) {
    const list = map.get(match.round) ?? [];
    list.push(match);
    map.set(match.round, list);
  }
  return [...map.entries()]
    .sort(([left], [right]) => left - right)
    .map(([round, roundMatches]) => ({
      round,
      matches: roundMatches.sort((left, right) => left.order - right.order),
    }));
}

function groupLetter(group: number) {
  return String.fromCharCode(65 + group);
}

function knockoutRoundLabel(round: number) {
  const remaining = maxKnockoutRound.value - round;
  if (remaining <= 0) return 'Finale';
  if (remaining === 1) return 'Semifinali';
  if (remaining === 2) return 'Quarti di finale';
  if (remaining === 3) return 'Ottavi di finale';
  return `Turno ${round}`;
}

function roundLabel(round: number, stage: 'league' | 'group' | 'knockout') {
  if (stage === 'knockout') return knockoutRoundLabel(round);
  return `Giornata ${round}`;
}

async function load(silent = false) {
  if (!silent) loading.value = true;
  try {
    tournament.value = await tournamentsApi.get(String(route.params.id));
    error.value = '';
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile caricare il campionato.';
  } finally {
    if (!silent) loading.value = false;
  }
}

async function handlePlay(matchId: string, gameIndex: number, turn?: 1 | 2) {
  let current = tournament.value;
  if (!current) return;
  let match = current.matches.find((item) => item.id === matchId);
  if (!match) return;

  busyMatch.value = matchId;
  try {
    if (match.status === 'played' || match.status === 'replay') {
      current = await tournamentsApi.startMatch(current.id, matchId);
      tournament.value = current;
      match = current.matches.find((item) => item.id === matchId);
    }
    if (!match) return;
    const result = match.gameResults[gameIndex];
    if (!result) return;

    applyTournamentGameOverride(result.gameKey, current.gameConfigs, current.settings.matchMode);
    const query: Record<string, string> = {
      campionato: current.id,
      partita: match.id,
      gioco: String(gameIndex),
    };
    if (current.settings.matchMode === 'turns') {
      query.turno = String(turn ?? 1);
    }
    await router.push({ path: result.gameKey, query });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile avviare la partita.';
  } finally {
    busyMatch.value = null;
  }
}

async function handleReplay(matchId: string) {
  await handlePlay(matchId, 0);
}

async function handleManualResult(
  matchId: string,
  gameIndex: number,
  scoreA: number,
  scoreB: number,
) {
  if (!tournament.value) return;
  busyMatch.value = matchId;
  try {
    tournament.value = await tournamentsApi.reportResult(tournament.value.id, matchId, {
      gameIndex,
      scoreA,
      scoreB,
    });
    error.value = '';
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile salvare il risultato.';
  } finally {
    busyMatch.value = null;
  }
}

function openGamePicker(matchId: string, gameIndex: number) {
  gamePicker.value = { matchId, gameIndex };
}

async function chooseGame(gameKey: string) {
  const picker = gamePicker.value;
  const current = tournament.value;
  if (!picker || !current) return;
  pickerBusy.value = true;
  try {
    const updated = await tournamentsApi.setMatchGame(
      current.id,
      picker.matchId,
      picker.gameIndex,
      gameKey,
    );
    tournament.value = updated;
    const match = updated.matches.find((item) => item.id === picker.matchId);
    const result = match?.gameResults[picker.gameIndex];
    const turn: 1 | 2 = updated.settings.matchMode === 'turns' && result?.scoreA !== null ? 2 : 1;
    gamePicker.value = null;
    await handlePlay(picker.matchId, picker.gameIndex, turn);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile scegliere il gioco.';
  } finally {
    pickerBusy.value = false;
  }
}

async function rename() {
  if (!tournament.value) return;
  const name = window.prompt('Nuovo nome del campionato', tournament.value.name);
  if (!name?.trim()) return;
  try {
    tournament.value = await tournamentsApi.rename(tournament.value.id, name.trim());
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile rinominare il campionato.';
  }
}

async function remove() {
  if (!tournament.value) return;
  if (!window.confirm(`Eliminare il campionato "${tournament.value.name}"?`)) return;
  try {
    await tournamentsApi.remove(tournament.value.id);
    await router.push({ name: 'campionati' });
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile eliminare il campionato.';
  }
}

watch(
  () => route.params.id,
  () => {
    tournament.value = null;
    loading.value = true;
    void load();
  },
);

onMounted(() => {
  void gameAccess.load();
  void load();
  pollTimer = setInterval(() => void load(true), 5000);
});

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
});
</script>

<template>
  <section class="page-wrap">
    <div class="mb-4">
      <RouterLink to="/campionati" class="text-sm font-semibold text-brand-600 hover:underline">
        Torna ai campionati
      </RouterLink>
    </div>

    <p v-if="loading && !tournament" class="text-slate-500">Caricamento campionato…</p>

    <div v-else-if="!tournament" class="rounded-3xl bg-white p-8 text-center shadow-fun">
      <p class="text-5xl">🏆</p>
      <p class="mt-3 font-display text-2xl font-bold text-slate-700">Campionato non trovato</p>
      <p class="mt-1 text-slate-500">{{ error }}</p>
    </div>

    <template v-else>
      <header class="app-card p-4 sm:p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-wide text-brand-500">
              {{ tournament.className }}
            </p>
            <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
              {{ tournament.name }}
            </h1>
            <p class="mt-1 truncate text-sm text-slate-500">
              {{ formatLabels[tournament.settings.format] ?? tournament.settings.format }}
              · {{ tournament.participants.length }} alunni ·
              {{ tournament.settings.matchMode === 'duel' ? 'Sfida a 2' : 'Due turni' }} ·
              {{
                manualTournament
                  ? 'Gioco scelto partita per partita'
                  : assignmentLabels[tournament.settings.gameAssignment]
              }}
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            <GameButton variant="secondary" size="sm" @click="rename">Rinomina</GameButton>
            <GameButton variant="danger" size="sm" @click="remove">Elimina</GameButton>
          </div>
        </div>

        <div class="mt-4">
          <div class="mb-1 flex justify-between text-sm font-semibold text-slate-500">
            <span>Avanzamento</span>
            <span>{{ matchesPlayed }} / {{ matchesTotal }} partite</span>
          </div>
          <div class="h-3 overflow-hidden rounded-full bg-brand-100">
            <div
              class="h-full rounded-full bg-gradient-to-r from-brand-500 to-fun-green transition-all"
              :style="{ width: `${progress}%` }"
            />
          </div>
        </div>
      </header>

      <div
        v-if="tabs.length > 1"
        class="no-scrollbar mt-3 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 shadow-sm ring-1 ring-brand-100 lg:inline-flex lg:overflow-visible"
      >
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="app-tab flex-1 whitespace-nowrap lg:flex-none lg:px-6"
          :class="{ 'app-tab--active': activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <p v-if="error" class="mt-4 rounded-2xl bg-fun-red/10 p-3 font-semibold text-fun-red">
        {{ error }}
      </p>

      <div
        v-if="championName"
        class="mt-4 rounded-3xl bg-gradient-to-br from-fun-amber/20 to-brand-50 p-6 text-center shadow-fun ring-1 ring-fun-amber/40"
      >
        <p class="text-5xl">👑</p>
        <p class="mt-2 text-sm font-bold uppercase tracking-wide text-fun-orange">
          Campione del torneo
        </p>
        <p class="font-display text-3xl font-bold text-brand-700">{{ championName }}</p>
      </div>

      <section
        v-if="activeTab === 'standings' && tournament.settings.format === 'round_robin'"
        class="app-card mt-3 p-4 sm:p-5"
      >
        <h2 class="mb-3 font-display text-xl font-bold text-brand-700 sm:text-2xl">Classifica</h2>
        <StandingsTable :standings="leagueStandings" />
      </section>

      <section
        v-if="activeTab === 'matches' && leagueRounds.length"
        class="app-card mt-3 p-4 sm:p-5"
      >
        <h2 class="mb-3 font-display text-2xl font-bold text-brand-700">Partite</h2>
        <div v-for="round in leagueRounds" :key="round.round" class="mb-4 last:mb-0">
          <h3 class="mb-2 font-semibold text-slate-500">
            {{ roundLabel(round.round, 'league') }}
          </h3>
          <div class="grid gap-2 lg:grid-cols-2">
            <MatchCard
              v-for="match in round.matches"
              :key="match.id"
              :tournament="tournament"
              :match="match"
              :busy="busyMatch === match.id"
              @play="handlePlay"
              @replay="handleReplay"
              @manual-result="handleManualResult"
              @choose-game="openGamePicker"
            />
          </div>
        </div>
      </section>

      <template v-if="tournament.settings.format === 'groups_knockout'">
        <template v-if="activeTab !== 'bracket'">
          <section
            v-for="group in groupSections"
            :key="group.group"
            class="app-card mt-3 p-4 sm:p-5"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="font-display text-xl font-bold text-brand-700 sm:text-2xl">
                Girone {{ groupLetter(group.group) }}
              </h2>
              <span
                class="rounded-full bg-fun-green/10 px-3 py-1 text-sm font-semibold text-fun-green"
              >
                Passano i primi {{ tournament.settings.qualifiersPerGroup ?? 2 }}
              </span>
            </div>
            <div v-if="activeTab === 'standings'" class="mt-3">
              <StandingsTable
                :standings="group.standings"
                :qualifiers="tournament.settings.qualifiersPerGroup ?? 2"
              />
            </div>
            <div v-if="activeTab === 'matches' && group.rounds.length" class="mt-4 space-y-4">
              <div v-for="round in group.rounds" :key="round.round">
                <h3 class="mb-2 font-semibold text-slate-500">
                  {{ roundLabel(round.round, 'group') }}
                </h3>
                <div class="grid gap-2 lg:grid-cols-2">
                  <MatchCard
                    v-for="match in round.matches"
                    :key="match.id"
                    :tournament="tournament"
                    :match="match"
                    :busy="busyMatch === match.id"
                    @play="handlePlay"
                    @replay="handleReplay"
                    @manual-result="handleManualResult"
                    @choose-game="openGamePicker"
                  />
                </div>
              </div>
            </div>
          </section>
        </template>

        <section
          v-if="activeTab === 'bracket' && knockoutRounds.length"
          class="app-card mt-3 p-4 sm:p-5"
        >
          <h2 class="mb-3 font-display text-2xl font-bold text-brand-700">Fase finale</h2>
          <div class="space-y-4">
            <div v-for="round in knockoutRounds" :key="round.round">
              <h3 class="mb-2 font-semibold text-slate-500">
                {{ knockoutRoundLabel(round.round) }}
              </h3>
              <div class="grid gap-2 lg:grid-cols-2">
                <MatchCard
                  v-for="match in round.matches"
                  :key="match.id"
                  :tournament="tournament"
                  :match="match"
                  :busy="busyMatch === match.id"
                  @play="handlePlay"
                  @replay="handleReplay"
                  @manual-result="handleManualResult"
                  @choose-game="openGamePicker"
                />
              </div>
            </div>
          </div>
        </section>
      </template>

      <section
        v-if="
          activeTab === 'bracket' &&
          tournament.settings.format === 'knockout' &&
          knockoutRounds.length
        "
        class="app-card mt-3 p-4 sm:p-5"
      >
        <h2 class="mb-3 font-display text-xl font-bold text-brand-700 sm:text-2xl">Tabellone</h2>
        <div class="space-y-4">
          <div v-for="round in knockoutRounds" :key="round.round">
            <h3 class="mb-2 font-semibold text-slate-500">
              {{ knockoutRoundLabel(round.round) }}
            </h3>
            <div class="grid gap-2 lg:grid-cols-2">
              <MatchCard
                v-for="match in round.matches"
                :key="match.id"
                :tournament="tournament"
                :match="match"
                :busy="busyMatch === match.id"
                @play="handlePlay"
                @replay="handleReplay"
                @manual-result="handleManualResult"
                @choose-game="openGamePicker"
              />
            </div>
          </div>
        </div>
      </section>

      <section v-if="activeTab === 'bracket' && eliminated.length" class="app-card mt-3 p-4 sm:p-5">
        <h2 class="mb-3 font-display text-xl font-bold text-brand-700 sm:text-2xl">Eliminati</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="item in eliminated"
            :key="item.participantId"
            class="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-500"
          >
            {{ item.name }} · {{ knockoutRoundLabel(item.round) }}
          </span>
        </div>
      </section>

      <p class="mt-4 text-center text-sm text-slate-400">
        La pagina si aggiorna automaticamente ogni 5 secondi.
      </p>
    </template>

    <GamePickerDialog
      :open="gamePicker !== null"
      :games="pickerGames"
      :busy="pickerBusy"
      @close="gamePicker = null"
      @select="chooseGame"
    />
  </section>
</template>
