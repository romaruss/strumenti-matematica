import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { ACCESS_ROLES } from '../../shared/roles'
import { requireRole } from '../auth'
import { getGameAccess, setGameAccess } from '../gameAccess'

const GameAccessUpdateSchema = z.object({
  access: z.record(
    z.string().min(1).max(200),
    z.enum(ACCESS_ROLES),
  ),
})

export async function registerGameRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/games/access', async () => getGameAccess())

  app.put(
    '/api/admin/games/access',
    { preHandler: requireRole('admin') },
    async (request, reply) => {
      const parsed = GameAccessUpdateSchema.safeParse(request.body)
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'Visibilità dei giochi non valida',
          issues: parsed.error.issues,
        })
      }

      return setGameAccess(parsed.data.access)
    },
  )
}
