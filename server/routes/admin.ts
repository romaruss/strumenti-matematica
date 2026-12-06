import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { USER_ROLES } from '../../shared/roles'
import { listUsers, requireRole, setUserRole } from '../auth'

const RoleUpdateSchema = z.object({
  role: z.enum(USER_ROLES),
})

export async function registerAdminRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    '/api/admin/users',
    { preHandler: requireRole('admin') },
    async () => listUsers(),
  )

  app.patch(
    '/api/admin/users/:uid',
    { preHandler: requireRole('admin') },
    async (request, reply) => {
      const { uid } = request.params as { uid: string }
      const parsed = RoleUpdateSchema.safeParse(request.body)
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'Ruolo non valido',
          issues: parsed.error.issues,
        })
      }

      if (request.authUser?.uid === uid && parsed.data.role !== 'admin') {
        return reply.code(400).send({
          error: 'Non puoi rimuovere il ruolo amministratore da te stesso.',
        })
      }

      const updated = setUserRole(uid, parsed.data.role)
      if (!updated) return reply.code(404).send({ error: 'Utente non trovato' })
      return updated
    },
  )
}
