import type { FastifyInstance } from 'fastify'
import { firebaseAuthConfigured, requireAuth } from '../auth'

export async function registerAuthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/auth/status', async () => ({
    configured: firebaseAuthConfigured(),
  }))

  app.get('/api/auth/me', { preHandler: requireAuth }, async (request) => ({
    uid: request.authUser?.uid,
    role: request.authUser?.role,
  }))
}
