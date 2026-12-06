import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { createReadStream, existsSync } from 'node:fs'
import { z } from 'zod'
import { GradeSchema, SubjectSchema } from '../../shared/schema'
import { roleAtLeast } from '../../shared/roles'
import { optionalAuth } from '../auth'
import {
  CanvaError,
  canvaAppBaseUrl,
  canvaConfigured,
  canvaRedirectUri,
  clearCanvaTokens,
  consumeCanvaOAuthState,
  createCanvaAuthorizationUrl,
  exchangeCanvaAuthorizationCode,
  getCanvaAsset,
  importCanvaDesign,
  isCanvaConnected,
  listCanvaDesigns,
} from '../canva'

const ImportSchema = z.object({
  designId: z.string().min(1).max(200),
  title: z.string().trim().max(120).optional(),
  format: z.enum(['png', 'pdf']).default('png'),
  pages: z.array(z.number().int().min(1)).min(1).max(100).optional(),
  subject: SubjectSchema.default('altro'),
  grade: z.array(GradeSchema).min(1).default([1]),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
})

const adminToken = process.env.CANVA_ADMIN_TOKEN?.trim()

function canvaAuthRequired(): boolean {
  return Boolean(adminToken)
}

function canvaAuthorized(request: FastifyRequest): boolean {
  if (roleAtLeast(request.authUser?.role ?? 'public', 'premium')) return true
  if (!adminToken) return false
  return request.headers['x-canva-admin-token'] === adminToken
}

function requireCanvaAuth(request: FastifyRequest, reply: FastifyReply): boolean {
  if (canvaAuthorized(request)) return true
  reply.code(401).send({
    error: 'Token amministratore Canva richiesto.',
    authRequired: true,
  })
  return false
}

function sendCanvaError(reply: FastifyReply, error: unknown) {
  if (error instanceof CanvaError) {
    return reply.code(error.status).send({ error: error.message, code: error.code })
  }
  return reply
    .code(500)
    .send({ error: error instanceof Error ? error.message : 'Errore Canva' })
}

function redirectToApp(
  reply: FastifyReply,
  params: Record<string, string>,
): FastifyReply {
  const url = new URL('/schede/canva', canvaAppBaseUrl())
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  return reply.redirect(url.toString())
}

export async function registerCanvaRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/canva/status', { preHandler: optionalAuth }, async (request) => ({
    configured: canvaConfigured(),
    connected: isCanvaConnected(),
    authRequired: canvaAuthRequired(),
    authorized: canvaAuthorized(request),
    redirectUri: canvaRedirectUri(),
    appBaseUrl: canvaAppBaseUrl(),
  }))

  app.get('/api/canva/connect', { preHandler: optionalAuth }, async (request, reply) => {
    if (!requireCanvaAuth(request, reply)) return
    try {
      return { authorizationUrl: createCanvaAuthorizationUrl() }
    } catch (error) {
      return sendCanvaError(reply, error)
    }
  })

  app.get('/api/canva/callback', async (request, reply) => {
    const query = request.query as {
      code?: string
      state?: string
      error?: string
      error_description?: string
    }
    const code = typeof query.code === 'string' ? query.code : undefined
    const state = typeof query.state === 'string' ? query.state : undefined
    const oauthError = typeof query.error === 'string' ? query.error : undefined
    const oauthErrorDescription =
      typeof query.error_description === 'string' ? query.error_description : undefined

    if (oauthError) {
      return redirectToApp(reply, {
        canva: 'error',
        message: oauthErrorDescription ?? oauthError,
      })
    }

    if (!code || !state) {
      return redirectToApp(reply, {
        canva: 'error',
        message: 'Risposta Canva incompleta.',
      })
    }

    const verifier = consumeCanvaOAuthState(state)
    if (!verifier) {
      return redirectToApp(reply, {
        canva: 'error',
        message: 'Sessione OAuth scaduta o non valida. Riprova il collegamento.',
      })
    }

    try {
      await exchangeCanvaAuthorizationCode(code, verifier)
      return redirectToApp(reply, { canva: 'connected' })
    } catch (error) {
      return redirectToApp(reply, {
        canva: 'error',
        message: error instanceof Error ? error.message : 'Collegamento Canva fallito.',
      })
    }
  })

  app.post('/api/canva/disconnect', { preHandler: optionalAuth }, async (request, reply) => {
    if (!requireCanvaAuth(request, reply)) return
    clearCanvaTokens()
    return reply.send({ ok: true })
  })

  app.get('/api/canva/designs', { preHandler: optionalAuth }, async (request, reply) => {
    if (!requireCanvaAuth(request, reply)) return
    if (!isCanvaConnected()) {
      return reply.code(401).send({ error: 'Account Canva non collegato.' })
    }

    const query = request.query as { query?: string; continuation?: string }
    const search = typeof query.query === 'string' ? query.query : undefined
    const continuation =
      typeof query.continuation === 'string' ? query.continuation : undefined

    try {
      return await listCanvaDesigns(search, continuation)
    } catch (error) {
      return sendCanvaError(reply, error)
    }
  })

  app.post('/api/canva/import', { preHandler: optionalAuth }, async (request, reply) => {
    if (!requireCanvaAuth(request, reply)) return
    if (!isCanvaConnected()) {
      return reply.code(401).send({ error: 'Account Canva non collegato.' })
    }

    const parsed = ImportSchema.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dati di importazione Canva non validi',
        issues: parsed.error.issues,
      })
    }

    try {
      const result = await importCanvaDesign({
        ...parsed.data,
        authorId: request.authUser?.uid,
        isPublished: true,
      })
      return reply.code(201).send(result)
    } catch (error) {
      return sendCanvaError(reply, error)
    }
  })

  app.get('/api/canva/assets/:id', async (request, reply) => {
    const { id } = request.params as { id: string }
    const asset = getCanvaAsset(id)

    if (!asset || !existsSync(asset.filePath)) {
      return reply.code(404).send({ error: 'File Canva non trovato.' })
    }

    reply.header('Content-Type', asset.mimeType)
    reply.header('Cache-Control', 'private, max-age=3600')
    return reply.send(createReadStream(asset.filePath))
  })
}
