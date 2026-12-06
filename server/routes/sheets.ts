import type { FastifyInstance } from 'fastify'
import { randomUUID } from 'node:crypto'
import { SheetInputSchema, SheetSchema, type Sheet } from '../../shared/schema'
import { roleAtLeast } from '../../shared/roles'
import { optionalAuth, requireAuth } from '../auth'
import { db } from '../db'

interface SheetRow {
  data: string
}

export async function registerSheetRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/sheets', { preHandler: optionalAuth }, async (request) => {
    const rows = db.prepare('SELECT data FROM sheets ORDER BY updatedAt DESC').all() as SheetRow[]
    const sheets = rows.map((row) => SheetSchema.parse(JSON.parse(row.data)))
    const user = request.authUser

    let visible: Sheet[]
    if (!user) {
      visible = sheets.filter((sheet) => sheet.isPublished)
    } else if (user.role === 'admin') {
      visible = sheets
    } else {
      visible = sheets.filter(
        (sheet) => sheet.isPublished || sheet.authorId === user.uid,
      )
    }

    return visible.map((sheet) =>
      user?.role === 'admin' || sheet.authorId === user?.uid
        ? sheet
        : { ...sheet, authorId: '' },
    )
  })

  app.get('/api/sheets/:id', { preHandler: optionalAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const row = db.prepare('SELECT data FROM sheets WHERE id = ?').get(id) as SheetRow | undefined
    if (!row) return reply.code(404).send({ error: 'Scheda non trovata' })

    const sheet = SheetSchema.parse(JSON.parse(row.data))
    const user = request.authUser
    if (!sheet.isPublished && user?.role !== 'admin' && sheet.authorId !== user?.uid) {
      return reply.code(404).send({ error: 'Scheda non trovata' })
    }
    return user?.role === 'admin' || sheet.authorId === user?.uid
      ? sheet
      : { ...sheet, authorId: '' }
  })

  app.post('/api/sheets', { preHandler: requireAuth }, async (request, reply) => {
    const parsed = SheetInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati scheda non validi', issues: parsed.error.issues })
    }

    if (
      parsed.data.isPublished &&
      !roleAtLeast(request.authUser?.role ?? 'public', 'premium')
    ) {
      return reply.code(403).send({
        error: 'Solo gli utenti premium o gli amministratori possono pubblicare schede.',
      })
    }

    const stamp = new Date().toISOString()
    const sheet: Sheet = {
      id: randomUUID(),
      authorId: request.authUser?.uid ?? 'local',
      createdAt: stamp,
      updatedAt: stamp,
      ...parsed.data,
    }

    db.prepare(
      'INSERT INTO sheets (id, title, data, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)',
    ).run(sheet.id, sheet.title, JSON.stringify(sheet), sheet.createdAt, sheet.updatedAt)

    return reply.code(201).send(sheet)
  })

  app.put('/api/sheets/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const existing = db.prepare('SELECT data FROM sheets WHERE id = ?').get(id) as SheetRow | undefined
    if (!existing) return reply.code(404).send({ error: 'Scheda non trovata' })

    const parsed = SheetInputSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dati scheda non validi', issues: parsed.error.issues })
    }

    const previous = SheetSchema.parse(JSON.parse(existing.data))
    const user = request.authUser
    if (previous.authorId !== user?.uid && user?.role !== 'admin') {
      return reply.code(403).send({ error: 'Puoi modificare solo le tue schede.' })
    }
    if (
      parsed.data.isPublished &&
      !previous.isPublished &&
      !roleAtLeast(user?.role ?? 'public', 'premium')
    ) {
      return reply.code(403).send({
        error: 'Solo gli utenti premium o gli amministratori possono pubblicare schede.',
      })
    }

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

  app.delete('/api/sheets/:id', { preHandler: requireAuth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const row = db.prepare('SELECT data FROM sheets WHERE id = ?').get(id) as SheetRow | undefined
    if (!row) return reply.code(404).send({ error: 'Scheda non trovata' })

    const sheet = SheetSchema.parse(JSON.parse(row.data))
    if (sheet.authorId !== request.authUser?.uid && request.authUser?.role !== 'admin') {
      return reply.code(403).send({ error: 'Puoi eliminare solo le tue schede.' })
    }

    db.prepare('DELETE FROM sheets WHERE id = ?').run(id)
    return reply.code(204).send()
  })
}
