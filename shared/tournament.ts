import { z } from 'zod'

export const TOURNAMENT_FORMATS = ['round_robin', 'knockout', 'groups_knockout'] as const
export const MATCH_MODES = ['turns', 'duel'] as const
export const GAME_ASSIGNMENT_MODES = ['per_match', 'per_round', 'all_games'] as const
export const MATCH_STAGES = ['league', 'group', 'knockout'] as const
export const MATCH_STATUSES = ['pending', 'played', 'replay', 'bye'] as const

export const MANUAL_GAME_KEY = '/torneo-manuale'

export function isManualGameKey(gameKey: string): boolean {
  return gameKey === MANUAL_GAME_KEY
}

export type TournamentFormat = (typeof TOURNAMENT_FORMATS)[number]
export type MatchMode = (typeof MATCH_MODES)[number]
export type GameAssignmentMode = (typeof GAME_ASSIGNMENT_MODES)[number]
export type MatchStage = (typeof MATCH_STAGES)[number]
export type MatchStatus = (typeof MATCH_STATUSES)[number]

export const ClassroomInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  students: z.array(z.string().trim().min(1).max(60)).min(1).max(60),
})

export type ClassroomInput = z.infer<typeof ClassroomInputSchema>

export interface Classroom extends ClassroomInput {
  id: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export const TournamentSettingsSchema = z.object({
  format: z.enum(TOURNAMENT_FORMATS),
  legs: z.union([z.literal(1), z.literal(2)]),
  matchMode: z.enum(MATCH_MODES),
  gameAssignment: z.enum(GAME_ASSIGNMENT_MODES),
  groupCount: z.number().int().min(2).max(16).optional(),
  qualifiersPerGroup: z.number().int().min(1).max(8).optional(),
})

export type TournamentSettings = z.infer<typeof TournamentSettingsSchema>

export const TournamentCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  classId: z.string().min(1),
  gameKeys: z.array(z.string().min(1).max(160)).min(1).max(20),
  settings: TournamentSettingsSchema,
  gameConfigs: z.record(z.string(), z.unknown()).default({}),
})

export type TournamentCreateInput = z.infer<typeof TournamentCreateSchema>

export const TournamentRenameSchema = z.object({
  name: z.string().trim().min(1).max(120),
})

export const MatchResultSchema = z.object({
  gameIndex: z.number().int().min(0).max(19),
  gameKey: z.string().min(1).max(160).optional(),
  turn: z.union([z.literal(1), z.literal(2)]).optional(),
  score: z.number().int().min(0).max(1_000_000).optional(),
  scoreA: z.number().int().min(0).max(1_000_000).optional(),
  scoreB: z.number().int().min(0).max(1_000_000).optional(),
})

export type MatchResultInput = z.infer<typeof MatchResultSchema>

export const MatchGameSchema = z.object({
  gameIndex: z.number().int().min(0).max(19),
  gameKey: z.string().min(1).max(160),
})

export type MatchGameInput = z.infer<typeof MatchGameSchema>

export interface TournamentParticipant {
  id: string
  name: string
}

export interface TournamentGameResult {
  gameKey: string
  scoreA: number | null
  scoreB: number | null
}

export interface TournamentMatch {
  id: string
  stage: MatchStage
  group: number | null
  round: number
  leg: 1 | 2
  order: number
  playerAId: string
  playerBId: string | null
  gameResults: TournamentGameResult[]
  scoreA: number
  scoreB: number
  status: MatchStatus
  winnerId: string | null
  pointsA: number
  pointsB: number
  playedAt: string | null
}

export type TournamentStatus = 'active' | 'completed'

export interface Tournament {
  id: string
  ownerId: string
  classId: string
  className: string
  name: string
  gameKeys: string[]
  settings: TournamentSettings
  participants: TournamentParticipant[]
  gameConfigs: Record<string, unknown>
  matches: TournamentMatch[]
  status: TournamentStatus
  championId: string | null
  createdAt: string
  updatedAt: string
}

export interface TournamentSummary {
  id: string
  classId: string
  className: string
  name: string
  gameKeys: string[]
  settings: TournamentSettings
  participantsCount: number
  matchesTotal: number
  matchesPlayed: number
  status: TournamentStatus
  championId: string | null
  updatedAt: string
}

export interface StandingRow {
  participantId: string
  name: string
  played: number
  won: number
  drawn: number
  lost: number
  points: number
  scoreFor: number
  scoreAgainst: number
  difference: number
}

export function isMatchComplete(match: TournamentMatch): boolean {
  return (
    match.gameResults.length > 0 &&
    match.gameResults.every(
      (result) => result.scoreA !== null && result.scoreB !== null,
    )
  )
}

function compareNames(left: { name: string }, right: { name: string }): number {
  if (left.name < right.name) return -1
  if (left.name > right.name) return 1
  return 0
}

export function pointsFor(scoreA: number, scoreB: number): [number, number] {
  if (scoreA > scoreB) return [3, 0]
  if (scoreA < scoreB) return [0, 3]
  return [1, 1]
}

export function matchLoserId(match: TournamentMatch): string | null {
  if (!match.playerBId || !match.winnerId) return null
  return match.winnerId === match.playerAId ? match.playerBId : match.playerAId
}

export function computeStandings(
  participants: TournamentParticipant[],
  matches: TournamentMatch[],
  filter: { stage: MatchStage; group?: number | null },
): StandingRow[] {
  const rows = new Map<string, StandingRow>()
  for (const participant of participants) {
    rows.set(participant.id, {
      participantId: participant.id,
      name: participant.name,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      scoreFor: 0,
      scoreAgainst: 0,
      difference: 0,
    })
  }

  for (const match of matches) {
    if (match.stage !== filter.stage || match.status !== 'played') continue
    if (filter.group !== undefined && match.group !== filter.group) continue
    if (!match.playerBId) continue

    const rowA = rows.get(match.playerAId)
    const rowB = rows.get(match.playerBId)
    if (!rowA || !rowB) continue

    rowA.played += 1
    rowB.played += 1
    rowA.scoreFor += match.scoreA
    rowA.scoreAgainst += match.scoreB
    rowB.scoreFor += match.scoreB
    rowB.scoreAgainst += match.scoreA
    rowA.points += match.pointsA
    rowB.points += match.pointsB

    if (match.scoreA > match.scoreB) {
      rowA.won += 1
      rowB.lost += 1
    } else if (match.scoreA < match.scoreB) {
      rowB.won += 1
      rowA.lost += 1
    } else {
      rowA.drawn += 1
      rowB.drawn += 1
    }
  }

  return [...rows.values()]
    .map((row) => ({ ...row, difference: row.scoreFor - row.scoreAgainst }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.difference - a.difference ||
        b.scoreFor - a.scoreFor ||
        compareNames(a, b),
    )
}

export function computeGroupStandings(
  tournament: Tournament,
  groupCount: number,
): { group: number; standings: StandingRow[] }[] {
  return Array.from({ length: groupCount }, (_, group) => {
    const participantIds = new Set<string>()
    for (const match of tournament.matches) {
      if (match.stage !== 'group' || match.group !== group) continue
      participantIds.add(match.playerAId)
      if (match.playerBId) participantIds.add(match.playerBId)
    }
    const participants = tournament.participants.filter((item) =>
      participantIds.has(item.id),
    )
    return {
      group,
      standings: computeStandings(participants, tournament.matches, {
        stage: 'group',
        group,
      }),
    }
  })
}

export function computeEliminated(
  tournament: Tournament,
): { participantId: string; name: string; round: number; stage: MatchStage }[] {
  const names = new Map(tournament.participants.map((item) => [item.id, item.name]))
  const eliminated = new Map<
    string,
    { participantId: string; name: string; round: number; stage: MatchStage }
  >()

  for (const match of tournament.matches) {
    if (match.stage !== 'knockout' || match.status !== 'played') continue
    const loserId = matchLoserId(match)
    if (!loserId) continue
    eliminated.set(loserId, {
      participantId: loserId,
      name: names.get(loserId) ?? 'Alunno',
      round: match.round,
      stage: match.stage,
    })
  }

  return [...eliminated.values()].sort(
    (a, b) => a.round - b.round || compareNames(a, b),
  )
}

export function findChampion(tournament: Tournament): string | null {
  if (tournament.settings.format === 'round_robin') {
    const standings = computeStandings(tournament.participants, tournament.matches, {
      stage: 'league',
    })
    return standings[0]?.participantId ?? null
  }

  const knockout = tournament.matches.filter((match) => match.stage === 'knockout')
  if (!knockout.length) return null
  const maxRound = Math.max(...knockout.map((match) => match.round))
  const finalMatches = knockout.filter((match) => match.round === maxRound)
  if (finalMatches.length !== 1) return null
  return finalMatches[0]?.winnerId ?? null
}
