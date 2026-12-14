import Fastify from 'fastify'
import cors from '@fastify/cors'
import { registerActivityRoutes } from './routes/activities'
import { registerAdminRoutes } from './routes/admin'
import { registerAuthRoutes } from './routes/auth'
import { registerCanvaRoutes } from './routes/canva'
import { registerGameRoutes } from './routes/games'
import { registerSheetRoutes } from './routes/sheets'
import { registerTournamentRoutes } from './routes/tournaments'
import { seedExtraSamples, seedIfEmpty } from './seed'

const app = Fastify({ logger: true })

await app.register(cors, { origin: true })

app.get('/api/health', async () => ({ ok: true }))

await registerAuthRoutes(app)
await registerAdminRoutes(app)
await registerGameRoutes(app)
await registerTournamentRoutes(app)
await registerActivityRoutes(app)
await registerSheetRoutes(app)
await registerCanvaRoutes(app)

seedIfEmpty()
seedExtraSamples()

const port = Number(process.env.PORT ?? 3001)

try {
  await app.listen({ host: '0.0.0.0', port })
  app.log.info(`API schede didattiche in ascolto sulla porta ${port}`)
} catch (error) {
  app.log.error(error)
  process.exit(1)
}
