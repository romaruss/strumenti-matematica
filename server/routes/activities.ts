import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { ActivityInputSchema, type ActivityDefinition } from '../../shared/schema'
import { roleAtLeast } from '../../shared/roles'
import { optionalAuth, requireAuth } from '../auth'
import { db } from '../db'

interface ActivityRow {
  data: string
}

export async function registerActivityRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/activities', { preHandler: optionalAuth }, async (request) => {
    const query = request.query as { published?: string }
    const rows = db
      .prepare('SELECT data FROM activities ORDER BY updatedAt DESC')
      .all() as ActivityRow[]
    const activities = rows.map((row) => JSON.parse(row.data) as ActivityDefinition)
    const user = request.authUser

    let visible: ActivityDefinition[]
    if (query.published === 'true' || !user) {
      visible = activities.filter((activity) => activity.metadata.isPublished)
    } else if (user.role === 'admin') {
      visible = activities
    } else {
      visible = activities.filter(
        (activity) =>
          activity.metadata.isPublished || activity.authorId === user.uid,
      )
    }

    return visible.map((activity) =>
      user?.role === 'admin' || activity.authorId === user?.uid
        ? activity
        : { ...activity, authorId: '' },
    )
  })

  app.get('/api/activities/:id', { preHandler: optionalAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const row = db.prepare('SELECT data FROM activities WHERE id = ?').get(id) as ActivityRow | undefined
    if (!row) return reply.code(404).send({ error: 'Attività non trovata' })

    const activity = JSON.parse(row.data) as ActivityDefinition
    const user = request.authUser
    if (
      !activity.metadata.isPublished &&
      user?.role !== 'admin' &&
      activity.authorId !== user?.uid
    ) {
      return reply.code(404).send({ error: 'Attività non trovata' })
    }
    return user?.role === 'admin' || activity.authorId === user?.uid
      ? activity
      : { ...activity, authorId: '' }
  })

  app.post('/api/activities', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = ActivityInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati attività non validi', issues: parsed.error.issues })
    }

    if (
      parsed.data.metadata.isPublished &&
      !roleAtLeast(request.authUser?.role ?? 'public', 'premium')
    ) {
      return reply.code(403).send({
        error: 'Solo gli utenti premium o gli amministratori possono pubblicare attività.',
      })
    }

    const stamp = new Date().toISOString()
    const activity: ActivityDefinition = {
      id: randomUUID(),
      authorId: request.authUser?.uid ?? 'local',
      createdAt: stamp,
      updatedAt: stamp,
      ...parsed.data,
    }

    db.prepare(
      'INSERT INTO activities (id, title, subject, isPublished, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).run(
      activity.id,
      activity.metadata.title,
      activity.metadata.subject,
      activity.metadata.isPublished ? 1 : 0,
      JSON.stringify(activity),
      activity.createdAt,
      activity.updatedAt,
    )

    return reply.code(201).send(activity)
  })

  app.put('/api/activities/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const existing = db.prepare('SELECT data FROM activities WHERE id = ?').get(id) as ActivityRow | undefined
    if (!existing) return reply.code(404).send({ error: 'Attività non trovata' })

    const parsed = ActivityInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati attività non validi', issues: parsed.error.issues })
    }

    const previous = JSON.parse(existing.data) as ActivityDefinition
    const user = request.authUser
    if (previous.authorId !== user?.uid && user?.role !== 'admin') {
      return reply.code(403).send({ error: 'Puoi modificare solo le tue attività.' })
    }
    if (
      parsed.data.metadata.isPublished &&
      !previous.metadata.isPublished &&
      !roleAtLeast(user?.role ?? 'public', 'premium')
    ) {
      return reply.code(403).send({
        error: 'Solo gli utenti premium o gli amministratori possono pubblicare attività.',
      })
    }

    const activity: ActivityDefinition = {
      ...previous,
      ...parsed.data,
      id,
      updatedAt: new Date().toISOString(),
    }

    db.prepare(
      'UPDATE activities SET title = ?, subject = ?, isPublished = ?, data = ?, updatedAt = ? WHERE id = ?',
    ).run(
      activity.metadata.title,
      activity.metadata.subject,
      activity.metadata.isPublished ? 1 : 0,
      JSON.stringify(activity),
      activity.updatedAt,
      id,
    )

    return activity
  })

  app.delete('/api/activities/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const row = db.prepare('SELECT data FROM activities WHERE id = ?').get(id) as ActivityRow | undefined
    if (!row) return reply.code(404).send({ error: 'Attività non trovata' })

    const activity = JSON.parse(row.data) as ActivityDefinition
    if (activity.authorId !== request.authUser?.uid && request.authUser?.role !== 'admin') {
      return reply.code(403).send({ error: 'Puoi eliminare solo le tue attività.' })
    }

    db.prepare('DELETE FROM activities WHERE id = ?').run(id)
    return reply.code(204).send()
  })
}
