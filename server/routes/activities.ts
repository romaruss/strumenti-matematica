import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { ActivityInputSchema, type ActivityDefinition } from '../../shared/schema'
import { db } from '../db'

interface ActivityRow {
  data: string
}

export async function registerActivityRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/activities', async (request) => {
    const query = request.query as { published?: string }
    const rows = (
      query.published === 'true'
        ? db.prepare('SELECT data FROM activities WHERE isPublished = 1 ORDER BY updatedAt DESC').all()
        : db.prepare('SELECT data FROM activities ORDER BY updatedAt DESC').all()
    ) as ActivityRow[]
    return rows.map((row) => JSON.parse(row.data) as ActivityDefinition)
  })

  app.get('/api/activities/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const row = db.prepare('SELECT data FROM activities WHERE id = ?').get(id) as ActivityRow | undefined
    if (!row) return reply.code(404).send({ error: 'Attività non trovata' })
    return JSON.parse(row.data) as ActivityDefinition
  })

  app.post('/api/activities', async (request, reply) => {
    const parsed = ActivityInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati attività non validi', issues: parsed.error.issues })
    }

    const stamp = new Date().toISOString()
    const activity: ActivityDefinition = {
      id: randomUUID(),
      authorId: 'local',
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

  app.put('/api/activities/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const existing = db.prepare('SELECT data FROM activities WHERE id = ?').get(id) as ActivityRow | undefined
    if (!existing) return reply.code(404).send({ error: 'Attività non trovata' })

    const parsed = ActivityInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati attività non validi', issues: parsed.error.issues })
    }

    const previous = JSON.parse(existing.data) as ActivityDefinition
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

  app.delete('/api/activities/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const result = db.prepare('DELETE FROM activities WHERE id = ?').run(id)
    if (result.changes === 0) return reply.code(404).send({ error: 'Attività non trovata' })
    return reply.code(204).send()
  })
}
