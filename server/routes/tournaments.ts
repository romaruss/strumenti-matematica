import { randomUUID } from 'node:crypto'
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import {
  ClassroomInputSchema,
  MatchGameSchema,
  MatchResultSchema,
  TournamentCreateSchema,
  TournamentRenameSchema,
  type Classroom,
  type Tournament,
} from '../../shared/tournament'
import { roleAtLeast } from '../../shared/roles'
import { requireAuth } from '../auth'
import { db } from '../db'
import { getGameAccess } from '../gameAccess'
import {
  applyMatchGame,
  applyMatchResult,
  createTournament,
  startMatch,
  toTournamentSummary,
} from '../tournamentEngine'

interface ClassroomRow {
  data: string
}

interface TournamentRow {
  data: string
}

function getClassroom(id: string): Classroom | null {
  const row = db
    .prepare('SELECT data FROM classrooms WHERE id = ?')
    .get(id) as ClassroomRow | undefined
  return row ? (JSON.parse(row.data) as Classroom) : null
}

function getTournament(id: string): Tournament | null {
  const row = db
    .prepare('SELECT data FROM tournaments WHERE id = ?')
    .get(id) as TournamentRow | undefined
  return row ? (JSON.parse(row.data) as Tournament) : null
}

function saveTournament(tournament: Tournament): void {
  db.prepare(
    'UPDATE tournaments SET name = ?, status = ?, data = ?, updatedAt = ? WHERE id = ?',
  ).run(
    tournament.name,
    tournament.status,
    JSON.stringify(tournament),
    tournament.updatedAt,
    tournament.id,
  )
}

function ownClassroom(
  request: FastifyRequest,
  reply: FastifyReply,
): Classroom | null {
  const { id } = request.params as { id: string }
  const classroom = getClassroom(id)
  if (!classroom) {
    void reply.code(404).send({ error: 'Classe non trovata.' })
    return null
  }
  if (classroom.ownerId !== request.authUser?.uid) {
    void reply.code(403).send({ error: 'Puoi gestire solo le tue classi.' })
    return null
  }
  return classroom
}

function ownTournament(
  request: FastifyRequest,
  reply: FastifyReply,
): Tournament | null {
  const { id } = request.params as { id: string }
  const tournament = getTournament(id)
  if (!tournament) {
    void reply.code(404).send({ error: 'Campionato non trovato.' })
    return null
  }
  if (tournament.ownerId !== request.authUser?.uid) {
    void reply.code(403).send({ error: 'Puoi gestire solo i tuoi campionati.' })
    return null
  }
  return tournament
}

function normalizedStudents(students: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const name of students.map((item) => item.trim()).filter(Boolean)) {
    const key = name.toLocaleLowerCase('it')
    if (seen.has(key)) continue
    seen.add(key)
    result.push(name)
  }
  return result
}

export async function registerTournamentRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/classrooms', { preHandler: requireAuth }, async (request) => {
    const rows = db
      .prepare('SELECT data FROM classrooms WHERE ownerId = ? ORDER BY updatedAt DESC')
      .all(request.authUser?.uid) as ClassroomRow[]
    return rows.map((row) => JSON.parse(row.data) as Classroom)
  })

  app.post('/api/classrooms', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = ClassroomInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati classe non validi', issues: parsed.error.issues })
    }

    const students = normalizedStudents(parsed.data.students)
    if (!students.length) {
      return reply.code(400).send({ error: 'Inserisci almeno un alunno.' })
    }

    const now = new Date().toISOString()
    const classroom: Classroom = {
      id: randomUUID(),
      ownerId: request.authUser?.uid ?? '',
      name: parsed.data.name.trim(),
      students,
      createdAt: now,
      updatedAt: now,
    }

    db.prepare(
      'INSERT INTO classrooms (id, ownerId, name, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(
      classroom.id,
      classroom.ownerId,
      classroom.name,
      JSON.stringify(classroom),
      classroom.createdAt,
      classroom.updatedAt,
    )

    return reply.code(201).send(classroom)
  })

  app.put('/api/classrooms/:id', { preHandler: requireAuth }, async (request, reply) => {
    const classroom = ownClassroom(request, reply)
    if (!classroom) return
    const parsed = ClassroomInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati classe non validi', issues: parsed.error.issues })
    }

    const students = normalizedStudents(parsed.data.students)
    if (!students.length) {
      return reply.code(400).send({ error: 'Inserisci almeno un alunno.' })
    }

    const updated: Classroom = {
      ...classroom,
      name: parsed.data.name.trim(),
      students,
      updatedAt: new Date().toISOString(),
    }

    db.prepare('UPDATE classrooms SET name = ?, data = ?, updatedAt = ? WHERE id = ?').run(
      updated.name,
      JSON.stringify(updated),
      updated.updatedAt,
      updated.id,
    )
    return updated
  })

  app.delete('/api/classrooms/:id', { preHandler: requireAuth }, async (request, reply) => {
    const classroom = ownClassroom(request, reply)
    if (!classroom) return
    db.prepare('DELETE FROM classrooms WHERE id = ?').run(classroom.id)
    return reply.code(204).send()
  })

  app.get('/api/tournaments', { preHandler: requireAuth }, async (request) => {
    const rows = db
      .prepare('SELECT data FROM tournaments WHERE ownerId = ? ORDER BY updatedAt DESC')
      .all(request.authUser?.uid) as TournamentRow[]
    return rows.map((row) => toTournamentSummary(JSON.parse(row.data) as Tournament))
  })

  app.post('/api/tournaments', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = TournamentCreateSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dati campionato non validi',
        issues: parsed.error.issues,
      })
    }
    if (!parsed.data.gameKeys.every((key) => key.startsWith('/'))) {
      return reply.code(400).send({ error: 'Gioco del campionato non valido.' })
    }
    const access = getGameAccess()
    if (
      !parsed.data.gameKeys.every((key) =>
        roleAtLeast(request.authUser?.role ?? 'public', access[key] ?? 'public'),
      )
    ) {
      return reply
        .code(403)
        .send({ error: 'Uno dei giochi scelti non è disponibile per il tuo livello.' })
    }

    const classroom = getClassroom(parsed.data.classId)
    if (!classroom) return reply.code(404).send({ error: 'Classe non trovata.' })
    if (classroom.ownerId !== request.authUser?.uid) {
      return reply.code(403).send({ error: 'Puoi usare solo le tue classi.' })
    }

    try {
      const tournament = createTournament(request.authUser?.uid ?? '', classroom, parsed.data)
      db.prepare(
        'INSERT INTO tournaments (id, ownerId, classId, name, status, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ).run(
        tournament.id,
        tournament.ownerId,
        tournament.classId,
        tournament.name,
        tournament.status,
        JSON.stringify(tournament),
        tournament.createdAt,
        tournament.updatedAt,
      )
      return reply.code(201).send(tournament)
    } catch (error) {
      return reply.code(400).send({
        error: error instanceof Error ? error.message : 'Impossibile creare il campionato.',
      })
    }
  })

  app.get('/api/tournaments/:id', { preHandler: requireAuth }, async (request, reply) => {
    const tournament = ownTournament(request, reply)
    if (!tournament) return
    return tournament
  })

  app.patch('/api/tournaments/:id', { preHandler: requireAuth }, async (request, reply) => {
    const tournament = ownTournament(request, reply)
    if (!tournament) return
    const parsed = TournamentRenameSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Nome campionato non valido.' })
    }
    tournament.name = parsed.data.name.trim()
    tournament.updatedAt = new Date().toISOString()
    saveTournament(tournament)
    return tournament
  })

  app.delete('/api/tournaments/:id', { preHandler: requireAuth }, async (request, reply) => {
    const tournament = ownTournament(request, reply)
    if (!tournament) return
    db.prepare('DELETE FROM tournaments WHERE id = ?').run(tournament.id)
    return reply.code(204).send()
  })

  app.post(
    '/api/tournaments/:id/matches/:matchId/start',
    { preHandler: requireAuth },
    async (request, reply) => {
      const tournament = ownTournament(request, reply)
      if (!tournament) return
      const { matchId } = request.params as { id: string; matchId: string }
      try {
        const updated = startMatch(tournament, matchId)
        saveTournament(updated)
        return updated
      } catch (error) {
        return reply.code(400).send({
          error: error instanceof Error ? error.message : 'Impossibile avviare la partita.',
        })
      }
    },
  )

  app.post(
    '/api/tournaments/:id/matches/:matchId/game',
    { preHandler: requireAuth },
    async (request, reply) => {
      const tournament = ownTournament(request, reply)
      if (!tournament) return
      const { matchId } = request.params as { id: string; matchId: string }
      const parsed = MatchGameSchema.safeParse(request.body)
      if (!parsed.success) {
        return reply.code(400).send({ error: 'Gioco della partita non valido.' })
      }
      const access = getGameAccess()
      if (
        !roleAtLeast(
          request.authUser?.role ?? 'public',
          access[parsed.data.gameKey] ?? 'public',
        )
      ) {
        return reply
          .code(403)
          .send({ error: 'Il gioco scelto non è disponibile per il tuo livello.' })
      }
      try {
        const updated = applyMatchGame(tournament, matchId, parsed.data)
        saveTournament(updated)
        return updated
      } catch (error) {
        return reply.code(400).send({
          error: error instanceof Error ? error.message : 'Impossibile scegliere il gioco.',
        })
      }
    },
  )

  app.post(
    '/api/tournaments/:id/matches/:matchId/result',
    { preHandler: requireAuth },
    async (request, reply) => {
      const tournament = ownTournament(request, reply)
      if (!tournament) return
      const { matchId } = request.params as { id: string; matchId: string }
      const parsed = MatchResultSchema.safeParse(request.body)
      if (!parsed.success) {
        return reply.code(400).send({ error: 'Risultato partita non valido.' })
      }
      try {
        const updated = applyMatchResult(tournament, matchId, parsed.data)
        saveTournament(updated)
        return updated
      } catch (error) {
        return reply.code(400).send({
          error: error instanceof Error ? error.message : 'Impossibile salvare il risultato.',
        })
      }
    },
  )
}
