import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { SheetInputSchema, type Sheet } from '../../shared/schema'
import { db } from '../db'

interface SheetRow {
  data: string
}

export async function registerSheetRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/sheets', async () => {
    const rows = db.prepare('SELECT data FROM sheets ORDER BY updatedAt DESC').all() as SheetRow[]
    return rows.map((row) => JSON.parse(row.data) as Sheet)
  })

  app.get('/api/sheets/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const row = db.prepare('SELECT data FROM sheets WHERE id = ?').get(id) as SheetRow | undefined
    if (!row) return reply.code(404).send({ error: 'Scheda non trovata' })
    return JSON.parse(row.data) as Sheet
  })

  app.post('/api/sheets', async (request, reply) => {
    const parsed = SheetInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati scheda non validi', issues: parsed.error.issues })
    }

    const stamp = new Date().toISOString()
    const sheet: Sheet = {
      id: randomUUID(),
      authorId: 'local',
      createdAt: stamp,
      updatedAt: stamp,
      ...parsed.data,
    }

    db.prepare(
      'INSERT INTO sheets (id, title, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
    ).run(sheet.id, sheet.title, JSON.stringify(sheet), sheet.createdAt, sheet.updatedAt)

    return reply.code(201).send(sheet)
  })

  app.put('/api/sheets/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const existing = db.prepare('SELECT data FROM sheets WHERE id = ?').get(id) as SheetRow | undefined
    if (!existing) return reply.code(404).send({ error: 'Scheda non trovata' })

    const parsed = SheetInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati scheda non validi', issues: parsed.error.issues })
    }

    const previous = JSON.parse(existing.data) as Sheet
    const sheet: Sheet = {
      ...previous,
      ...parsed.data,
      id,
      updatedAt: new Date().toISOString(),
    }

    db.prepare('UPDATE sheets SET title = ?, data = ?, updatedAt = ? WHERE id = ?').run(
      sheet.title,
      JSON.stringify(sheet),
      sheet.updatedAt,
      id,
    )

    return sheet
  })

  app.delete('/api/sheets/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const result = db.prepare('DELETE FROM sheets WHERE id = ?').run(id)
    if (result.changes === 0) return reply.code(404).send({ error: 'Scheda non trovata' })
    return reply.code(204).send()
  })
}
