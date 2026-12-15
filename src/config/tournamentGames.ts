import type { Subject } from '@shared/schema';
import { MANUAL_GAME_KEY, type Tournament } from '@shared/tournament';
import { CATALOG_GAMES } from './catalogGames';
import { setTournamentOverride } from '@/composables/usePersistentState';

export interface TournamentGameDefinition {
  key: string;
  title: string;
  emoji: string;
  description: string;
  subject: Subject;
  grade: [number, ...number[]];
  storageKey?: string;
  supportsDuel: boolean;
}

export const MANUAL_TOURNAMENT_GAME: TournamentGameDefinition = {
  key: MANUAL_GAME_KEY,
  title: 'Torneo manuale',
  emoji: '✍️',
  description: 'Scegli il gioco o inserisci il risultato partita per partita.',
  subject: 'altro',
  grade: [1, 2, 3, 4, 5],
  supportsDuel: true,
};

const customGames: TournamentGameDefinition[] = [
  {
    key: '/operazioni',
    title: 'Operazioni',
    emoji: '🔢',
    description: 'Addizioni, sottrazioni, moltiplicazioni e divisioni.',
    subject: 'matematica',
    grade: [1, 2, 3, 4, 5],
    storageKey: 'operazioni-config',
    supportsDuel: true,
  },
  {
    key: '/equivalenze',
    title: 'Equivalenze',
    emoji: '📏',
    description: 'Converti misure con scala, virgola, tabella e modalità interattiva.',
    subject: 'matematica',
    grade: [3, 4, 5],
    storageKey: 'equivalenze-config',
    supportsDuel: true,
  },
  {
    key: '/armadio-100',
    title: 'Armadio del 100',
    emoji: '🎯',
    description: 'Estrai i numeri nascosti nella griglia del 100.',
    subject: 'matematica',
    grade: [1, 2],
    storageKey: 'armadio-config',
    supportsDuel: true,
  },
  {
    key: '/tabelline',
    title: 'Tabelline',
    emoji: '✖️',
    description: 'Allena le tabelline dal 2 al 9.',
    subject: 'matematica',
    grade: [2, 3, 4, 5],
    storageKey: 'tabelline-config',
    supportsDuel: true,
  },
  {
    key: '/somme',
    title: 'Somme a memoria',
    emoji: '➕',
    description: 'Amici del 10, numeri uguali e somme entro il 20.',
    subject: 'matematica',
    grade: [1, 2],
    storageKey: 'somme-config',
    supportsDuel: true,
  },
  {
    key: '/verbi-coniugazione',
    title: 'Coniuga il verbo',
    emoji: '✍️',
    description: 'Scrivi la forma corretta al modo, tempo e persona indicati.',
    subject: 'italiano',
    grade: [3, 4, 5],
    storageKey: 'verbi-coniugazione-config',
    supportsDuel: true,
  },
  {
    key: '/verbi-forma',
    title: 'Trova la forma',
    emoji: '✅',
    description: 'Scegli la coniugazione corretta tra le opzioni.',
    subject: 'italiano',
    grade: [3, 4, 5],
    storageKey: 'verbi-forma-config',
    supportsDuel: true,
  },
  {
    key: '/verbi-caratteristiche',
    title: 'Indovina le caratteristiche',
    emoji: '🔎',
    description: 'Riconosci modo, tempo, persona e coniugazione.',
    subject: 'italiano',
    grade: [3, 4, 5],
    storageKey: 'verbi-caratteristiche-config',
    supportsDuel: true,
  },
];

const catalogGames: TournamentGameDefinition[] = CATALOG_GAMES.filter(
  (game) => game.kind === 'quiz',
).map((game) => ({
  key: `/gioco/${game.slug}`,
  title: game.title,
  emoji: game.emoji,
  description: game.description,
  subject: game.subject,
  grade: game.grade,
  supportsDuel: false,
}));

export const TOURNAMENT_GAMES: TournamentGameDefinition[] = [
  MANUAL_TOURNAMENT_GAME,
  ...customGames,
  ...catalogGames,
];

export function isManualTournament(tournament: Pick<Tournament, 'gameKeys'>): boolean {
  return tournament.gameKeys.includes(MANUAL_GAME_KEY);
}

export function tournamentGameDefinition(key: string): TournamentGameDefinition | null {
  return TOURNAMENT_GAMES.find((game) => game.key === key) ?? null;
}

export function snapshotGameConfig(gameKey: string): unknown {
  const game = tournamentGameDefinition(gameKey);
  if (!game?.storageKey) return {};
  try {
    const stored = localStorage.getItem(game.storageKey);
    return stored === null ? {} : (JSON.parse(stored) as unknown);
  } catch {
    return {};
  }
}

export function applyTournamentGameOverride(
  gameKey: string,
  gameConfigs: Record<string, unknown>,
  matchMode: 'turns' | 'duel',
): void {
  const game = tournamentGameDefinition(gameKey);
  if (!game?.storageKey) return;
  const raw = gameConfigs[gameKey];
  const config =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? { ...(raw as Record<string, unknown>) }
      : {};
  config.challenge = matchMode === 'duel';
  setTournamentOverride(game.storageKey, config);
}
