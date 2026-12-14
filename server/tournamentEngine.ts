import { randomInt, randomUUID } from 'node:crypto'
import {
  computeGroupStandings,
  computeStandings,
  findChampion,
  isManualGameKey,
  isMatchComplete,
  pointsFor,
  type Classroom,
  type MatchGameInput,
  type MatchResultInput,
  type MatchStage,
  type Tournament,
  type TournamentCreateInput,
  type TournamentGameResult,
  type TournamentMatch,
  type TournamentParticipant,
  type TournamentSettings,
  type TournamentSummary,
} from '../shared/tournament'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = randomInt(index + 1)
    ;[copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]]
  }
  return copy
}

function pick<T>(items: T[]): T {
  return items[randomInt(items.length)]
}

function roundGame(settings: TournamentSettings, gameKeys: string[]): string {
  return pick(gameKeys)
}

function assignedGames(
  settings: TournamentSettings,
  gameKeys: string[],
  currentRoundGame: string | null,
): string[] {
  if (settings.gameAssignment === 'all_games') return [...gameKeys]
  return [currentRoundGame ?? pick(gameKeys)]
}

function makeGameResults(gameKeys: string[]): TournamentGameResult[] {
  return gameKeys.map((gameKey) => ({ gameKey, scoreA: null, scoreB: null }))
}

interface MakeMatchOptions {
  stage: MatchStage
  group: number | null
  round: number
  leg: 1 | 2
  order: number
  playerAId: string
  playerBId: string | null
  settings: TournamentSettings
  gameKeys: string[]
  currentRoundGame: string | null
}

function makeMatch(options: MakeMatchOptions): TournamentMatch {
  if (!options.playerBId) {
    return {
      id: randomUUID(),
      stage: options.stage,
      group: options.group,
      round: options.round,
      leg: options.leg,
      order: options.order,
      playerAId: options.playerAId,
      playerBId: null,
      gameResults: [],
      scoreA: 0,
      scoreB: 0,
      status: 'bye',
      winnerId: options.playerAId,
      pointsA: 0,
      pointsB: 0,
      playedAt: null,
    }
  }

  return {
    id: randomUUID(),
    stage: options.stage,
    group: options.group,
    round: options.round,
    leg: options.leg,
    order: options.order,
    playerAId: options.playerAId,
    playerBId: options.playerBId,
    gameResults: makeGameResults(
      assignedGames(options.settings, options.gameKeys, options.currentRoundGame),
    ),
    scoreA: 0,
    scoreB: 0,
    status: 'pending',
    winnerId: null,
    pointsA: 0,
    pointsB: 0,
    playedAt: null,
  }
}

function roundRobinPairs(participantIds: string[]): string[][] {
  const list = shuffle(participantIds)
  if (list.length % 2 === 1) list.push('')

  const rounds: string[][] = []
  const totalRounds = list.length - 1
  let rotating = list.slice(1)

  for (let round = 0; round < totalRounds; round += 1) {
    const current = [list[0], ...rotating]
    const pairs: string[] = []
    for (let index = 0; index < current.length / 2; index += 1) {
      const left = current[index]
      const right = current[current.length - 1 - index]
      if (left && right) {
        pairs.push(left, right)
      }
    }
    rounds.push(pairs)
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, -1)]
  }

  return rounds
}

function createRoundRobin(
  tournament: Tournament,
  participantIds: string[],
  stage: MatchStage,
  group: number | null,
  legs: 1 | 2,
): void {
  const rounds = roundRobinPairs(participantIds)
  let order = tournament.matches.filter((match) => match.stage === stage).length

  for (let roundIndex = 0; roundIndex < rounds.length; roundIndex += 1) {
    const round = roundIndex + 1
    const currentRoundGame =
      tournament.settings.gameAssignment === 'per_round'
        ? roundGame(tournament.settings, tournament.gameKeys)
        : null
    const pairs = rounds[roundIndex]

    for (let index = 0; index < pairs.length; index += 2) {
      const playerAId = pairs[index]
      const playerBId = pairs[index + 1]
      order += 1
      tournament.matches.push(
        makeMatch({
          stage,
          group,
          round,
          leg: 1,
          order,
          playerAId,
          playerBId,
          settings: tournament.settings,
          gameKeys: tournament.gameKeys,
          currentRoundGame,
        }),
      )

      if (legs === 2) {
        order += 1
        tournament.matches.push(
          makeMatch({
            stage,
            group,
            round: round + rounds.length,
            leg: 2,
            order,
            playerAId: playerBId,
            playerBId: playerAId,
            settings: tournament.settings,
            gameKeys: tournament.gameKeys,
            currentRoundGame:
              tournament.settings.gameAssignment === 'per_round'
                ? roundGame(tournament.settings, tournament.gameKeys)
                : null,
          }),
        )
      }
    }
  }
}

function groupParticipants(
  participants: TournamentParticipant[],
  groupCount: number,
): TournamentParticipant[][] {
  const groups = Array.from({ length: groupCount }, () => [] as TournamentParticipant[])
  shuffle(participants).forEach((participant, index) => {
    groups[index % groupCount].push(participant)
  })
  return groups
}

function createGroupStage(tournament: Tournament): void {
  const groupCount = tournament.settings.groupCount ?? 2
  const groups = groupParticipants(tournament.participants, groupCount)
  groups.forEach((group, groupIndex) => {
    createRoundRobin(
      tournament,
      group.map((participant) => participant.id),
      'group',
      groupIndex,
      tournament.settings.legs,
    )
  })
}

function createKnockoutRound(
  tournament: Tournament,
  round: number,
  participantIds: string[],
): void {
  if (participantIds.length < 2) return

  const currentRoundGame =
    tournament.settings.gameAssignment === 'per_round'
      ? roundGame(tournament.settings, tournament.gameKeys)
      : null
  let order = 0
  for (let index = 0; index < participantIds.length; index += 2) {
    const playerAId = participantIds[index]
    const playerBId = participantIds[index + 1] ?? null
    order += 1
    tournament.matches.push(
      makeMatch({
        stage: 'knockout',
        group: null,
        round,
        leg: 1,
        order,
        playerAId,
        playerBId,
        settings: tournament.settings,
        gameKeys: tournament.gameKeys,
        currentRoundGame,
      }),
    )
  }
}

function allPlayed(matches: TournamentMatch[]): boolean {
  return matches.every((match) => match.status === 'played' || match.status === 'bye')
}

function knockoutWinners(tournament: Tournament, round: number): string[] {
  return tournament.matches
    .filter((match) => match.stage === 'knockout' && match.round === round)
    .sort((a, b) => a.order - b.order)
    .map((match) => match.winnerId)
    .filter((winnerId): winnerId is string => Boolean(winnerId))
}

function qualifierSeeds(tournament: Tournament): string[] {
  const groupCount = tournament.settings.groupCount ?? 2
  const qualifiers = tournament.settings.qualifiersPerGroup ?? 2
  const groups = computeGroupStandings(tournament, groupCount).map((group) =>
    group.standings.slice(0, qualifiers).map((row) => row.participantId),
  )

  if (qualifiers === 2 && groups.length > 1) {
    const winners = shuffle(groups.map((group) => group[0]).filter(Boolean))
    const runners = shuffle(groups.map((group) => group[1]).filter(Boolean))
    return winners.flatMap((winner, index) => [
      winner,
      runners[(index + 1) % runners.length],
    ])
  }

  const pools: string[][] = []
  for (let rank = 0; rank < qualifiers; rank += 1) {
    pools.push(...groups.map((group) => group[rank]).filter(Boolean))
  }
  return shuffle(pools)
}

function syncKnockout(tournament: Tournament): void {
  if (tournament.settings.format === 'round_robin') return

  if (tournament.settings.format === 'groups_knockout') {
    const groupMatches = tournament.matches.filter((match) => match.stage === 'group')
    if (!groupMatches.length || !allPlayed(groupMatches)) return
    if (!tournament.matches.some((match) => match.stage === 'knockout')) {
      createKnockoutRound(tournament, 1, qualifierSeeds(tournament))
    }
  } else if (!tournament.matches.some((match) => match.stage === 'knockout')) {
    createKnockoutRound(
      tournament,
      1,
      shuffle(tournament.participants.map((participant) => participant.id)),
    )
    return
  }

  const knockout = tournament.matches.filter((match) => match.stage === 'knockout')
  let maxRound = Math.max(...knockout.map((match) => match.round))

  for (let guard = 0; guard < 12; guard += 1) {
    const current = knockout.filter((match) => match.round === maxRound)
    if (!current.length || !allPlayed(current)) return
    const winners = knockoutWinners(tournament, maxRound)
    if (winners.length <= 1) return
    createKnockoutRound(tournament, maxRound + 1, winners)
    maxRound += 1
  }
}

function finalizeMatch(match: TournamentMatch): void {
  if (match.status === 'bye') return

  const complete = isMatchComplete(match)
  if (!complete) {
    match.scoreA = match.gameResults.reduce((sum, result) => sum + (result.scoreA ?? 0), 0)
    match.scoreB = match.gameResults.reduce((sum, result) => sum + (result.scoreB ?? 0), 0)
    match.status = 'pending'
    match.winnerId = null
    match.pointsA = 0
    match.pointsB = 0
    match.playedAt = null
    return
  }

  match.scoreA = match.gameResults.reduce((sum, result) => sum + (result.scoreA ?? 0), 0)
  match.scoreB = match.gameResults.reduce((sum, result) => sum + (result.scoreB ?? 0), 0)
  match.playedAt = new Date().toISOString()

  if (match.scoreA === match.scoreB && match.stage === 'knockout') {
    match.status = 'replay'
    match.winnerId = null
    match.pointsA = 0
    match.pointsB = 0
    return
  }

  match.status = 'played'
  if (match.scoreA > match.scoreB) {
    match.winnerId = match.playerAId
  } else if (match.scoreB > match.scoreA) {
    match.winnerId = match.playerBId
  } else {
    match.winnerId = null
  }
  const [pointsA, pointsB] = pointsFor(match.scoreA, match.scoreB)
  match.pointsA = pointsA
  match.pointsB = pointsB
}

function removeDownstream(tournament: Tournament, match: TournamentMatch): void {
  if (match.stage === 'group') {
    tournament.matches = tournament.matches.filter((item) => item.stage !== 'knockout')
    return
  }
  if (match.stage === 'knockout') {
    tournament.matches = tournament.matches.filter(
      (item) => !(item.stage === 'knockout' && item.round > match.round),
    )
  }
}

export function syncTournament(tournament: Tournament): Tournament {
  tournament.matches.forEach(finalizeMatch)
  syncKnockout(tournament)
  tournament.matches.forEach(finalizeMatch)

  const activeMatches = tournament.matches.filter((match) => match.status !== 'bye')
  const complete =
    activeMatches.length > 0 &&
    activeMatches.every((match) => match.status === 'played') &&
    tournament.matches.every((match) => match.status !== 'replay')
  tournament.championId = complete ? findChampion(tournament) : null
  tournament.status = complete && tournament.championId ? 'completed' : 'active'
  return tournament
}

export function createTournament(
  ownerId: string,
  classroom: Classroom,
  input: TournamentCreateInput,
): Tournament {
  const participants: TournamentParticipant[] = classroom.students.map((name) => ({
    id: randomUUID(),
    name,
  }))

  if (participants.length < 2) {
    throw new Error('Servono almeno due alunni per creare un campionato.')
  }

  const settings = input.settings
  if (settings.format === 'groups_knockout') {
    const groupCount = settings.groupCount ?? 2
    const qualifiers = settings.qualifiersPerGroup ?? 2
    if (groupCount < 2) throw new Error('Servono almeno due gironi.')
    if (groupCount * 2 > participants.length) {
      throw new Error('Troppo pochi alunni per il numero di gironi scelto.')
    }
    if (Math.floor(participants.length / groupCount) < qualifiers) {
      throw new Error('Troppi qualificati per la dimensione dei gironi.')
    }
  }

  const now = new Date().toISOString()
  const tournament: Tournament = {
    id: randomUUID(),
    ownerId,
    classId: classroom.id,
    className: classroom.name,
    name: input.name,
    gameKeys: [...new Set(input.gameKeys)],
    settings,
    participants,
    gameConfigs: input.gameConfigs,
    matches: [],
    status: 'active',
    championId: null,
    createdAt: now,
    updatedAt: now,
  }

  if (settings.format === 'round_robin') {
    createRoundRobin(
      tournament,
      participants.map((participant) => participant.id),
      'league',
      null,
      settings.legs,
    )
  } else if (settings.format === 'knockout') {
    createKnockoutRound(
      tournament,
      1,
      shuffle(participants.map((participant) => participant.id)),
    )
  } else {
    createGroupStage(tournament)
  }

  return syncTournament(tournament)
}

export function startMatch(tournament: Tournament, matchId: string): Tournament {
  const match = tournament.matches.find((item) => item.id === matchId)
  if (!match) throw new Error('Partita non trovata.')
  if (match.status === 'bye') throw new Error('Questa partita è già assegnata a tavolino.')

  removeDownstream(tournament, match)
  match.gameResults = match.gameResults.map((result) => ({
    ...result,
    scoreA: null,
    scoreB: null,
  }))
  match.scoreA = 0
  match.scoreB = 0
  match.status = 'pending'
  match.winnerId = null
  match.pointsA = 0
  match.pointsB = 0
  match.playedAt = null
  tournament.updatedAt = new Date().toISOString()
  return syncTournament(tournament)
}

export function applyMatchGame(
  tournament: Tournament,
  matchId: string,
  payload: MatchGameInput,
): Tournament {
  const match = tournament.matches.find((item) => item.id === matchId)
  if (!match) throw new Error('Partita non trovata.')
  if (match.status === 'bye') throw new Error('Questa partita è già assegnata a tavolino.')

  const gameResult = match.gameResults[payload.gameIndex]
  if (!gameResult) throw new Error('Gioco della partita non valido.')
  if (!payload.gameKey.startsWith('/')) throw new Error('Gioco della partita non valido.')
  if (gameResult.scoreA !== null || gameResult.scoreB !== null) {
    throw new Error('Non puoi cambiare gioco dopo aver registrato un risultato.')
  }

  gameResult.gameKey = payload.gameKey
  removeDownstream(tournament, match)
  tournament.updatedAt = new Date().toISOString()
  return syncTournament(tournament)
}

export function applyMatchResult(
  tournament: Tournament,
  matchId: string,
  payload: MatchResultInput,
): Tournament {
  const match = tournament.matches.find((item) => item.id === matchId)
  if (!match) throw new Error('Partita non trovata.')
  if (match.status === 'bye') throw new Error('Questa partita è già assegnata a tavolino.')

  const gameResult = match.gameResults[payload.gameIndex]
  if (!gameResult) throw new Error('Gioco della partita non valido.')

  if (payload.gameKey) {
    if (!payload.gameKey.startsWith('/')) throw new Error('Gioco della partita non valido.')
    if (isManualGameKey(gameResult.gameKey)) {
      gameResult.gameKey = payload.gameKey
    } else if (payload.gameKey !== gameResult.gameKey) {
      throw new Error('Il gioco della partita non corrisponde.')
    }
  }

  if (tournament.settings.matchMode === 'duel' || isManualGameKey(gameResult.gameKey)) {
    if (payload.scoreA === undefined || payload.scoreB === undefined) {
      throw new Error(
        isManualGameKey(gameResult.gameKey)
          ? 'Il risultato manuale richiede il punteggio di entrambi gli alunni.'
          : 'La sfida richiede il punteggio di entrambi gli alunni.',
      )
    }
    gameResult.scoreA = payload.scoreA
    gameResult.scoreB = payload.scoreB
  } else {
    if (!payload.turn || payload.score === undefined) {
      throw new Error('Il turno richiede il punteggio di un alunno.')
    }
    if (payload.turn === 1) gameResult.scoreA = payload.score
    else gameResult.scoreB = payload.score
  }

  removeDownstream(tournament, match)
  tournament.updatedAt = new Date().toISOString()
  return syncTournament(tournament)
}

export function toTournamentSummary(tournament: Tournament): TournamentSummary {
  return {
    id: tournament.id,
    classId: tournament.classId,
    className: tournament.className,
    name: tournament.name,
    gameKeys: tournament.gameKeys,
    settings: tournament.settings,
    participantsCount: tournament.participants.length,
    matchesTotal: tournament.matches.filter((match) => match.status !== 'bye').length,
    matchesPlayed: tournament.matches.filter((match) => match.status === 'played').length,
    status: tournament.status,
    championId: tournament.championId,
    updatedAt: tournament.updatedAt,
  }
}

export function standingsForLeague(tournament: Tournament) {
  return computeStandings(tournament.participants, tournament.matches, {
    stage: 'league',
  })
}
