import type { FastifyReply, FastifyRequest } from 'fastify'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import { db } from './db'
import {
  isUserRole,
  roleAtLeast,
  type AccessRole,
  type UserRole,
} from '../shared/roles'

export interface AuthUser {
  uid: string
  role: UserRole
}

export interface UserRecord extends AuthUser {
  createdAt: string
  updatedAt: string
}

interface UserRow {
  uid: string
  role: string
  createdAt: string
  updatedAt: string
}

declare module 'fastify' {
  interface FastifyRequest {
    authUser?: AuthUser
  }
}

const projectId = process.env.FIREBASE_PROJECT_ID?.trim()
const adminUids = new Set(
  (process.env.ADMIN_UIDS ?? '')
    .split(',')
    .map((uid) => uid.trim())
    .filter(Boolean),
)

const firebaseJwks = projectId
  ? createRemoteJWKSet(
      new URL(
        'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
      ),
    )
  : null

class AuthError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

export function firebaseAuthConfigured(): boolean {
  return Boolean(projectId)
}

function toUserRecord(row: UserRow): UserRecord {
  return {
    uid: row.uid,
    role: isUserRole(row.role) ? row.role : 'registered',
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export function getUser(uid: string): UserRecord | null {
  const row = db
    .prepare('SELECT uid, role, createdAt, updatedAt FROM users WHERE uid = ?')
    .get(uid) as UserRow | undefined
  return row ? toUserRecord(row) : null
}

export function listUsers(): UserRecord[] {
  const rows = db
    .prepare('SELECT uid, role, createdAt, updatedAt FROM users ORDER BY createdAt ASC')
    .all() as UserRow[]
  return rows.map(toUserRecord)
}

export function setUserRole(uid: string, role: UserRole): UserRecord | null {
  const existing = getUser(uid)
  if (!existing) return null
  const updatedAt = new Date().toISOString()
  db.prepare('UPDATE users SET role = ?, updatedAt = ? WHERE uid = ?').run(
    role,
    updatedAt,
    uid,
  )
  return { ...existing, role, updatedAt }
}

export function getOrCreateUser(uid: string): UserRecord {
  const existing = getUser(uid)
  const now = new Date().toISOString()

  if (existing) {
    if (adminUids.has(uid) && existing.role !== 'admin') {
      db.prepare('UPDATE users SET role = ?, updatedAt = ? WHERE uid = ?').run(
        'admin',
        now,
        uid,
      )
      return { ...existing, role: 'admin', updatedAt: now }
    }
    return existing
  }

  const role: UserRole = adminUids.has(uid) ? 'admin' : 'registered'
  db.prepare(
    'INSERT INTO users (uid, role, createdAt, updatedAt) VALUES (?, ?, ?, ?)',
  ).run(uid, role, now, now)
  return { uid, role, createdAt: now, updatedAt: now }
}

function bearerToken(request: FastifyRequest): string | null {
  const authorization = request.headers.authorization
  if (!authorization?.startsWith('Bearer ')) return null
  const token = authorization.slice('Bearer '.length).trim()
  return token || null
}

async function verifyIdToken(token: string): Promise<string> {
  if (!projectId || !firebaseJwks) {
    throw new AuthError(503, 'Autenticazione non configurata sul server.')
  }

  try {
    const { payload } = await jwtVerify(token, firebaseJwks, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
    })
    if (typeof payload.sub !== 'string' || !payload.sub) {
      throw new Error('UID mancante')
    }
    return payload.sub
  } catch {
    throw new AuthError(401, 'Sessione non valida o scaduta.')
  }
}

export async function optionalAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const token = bearerToken(request)
  if (!token) return

  try {
    const uid = await verifyIdToken(token)
    request.authUser = getOrCreateUser(uid)
  } catch (error) {
    const authError =
      error instanceof AuthError
        ? error
        : new AuthError(401, 'Sessione non valida o scaduta.')
    reply.code(authError.status).send({ error: authError.message })
  }
}

export async function requireAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  await optionalAuth(request, reply)
  if (reply.sent) return
  if (!request.authUser) {
    reply.code(401).send({ error: 'Accedi per continuare.' })
  }
}

export function requireRole(minRole: AccessRole) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    await requireAuth(request, reply)
    if (reply.sent || !request.authUser) return
    if (!roleAtLeast(request.authUser.role, minRole)) {
      reply.code(403).send({ error: 'Permessi insufficienti per questa operazione.' })
    }
  }
}
