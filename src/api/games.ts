import type { GameAccessMap } from '@shared/roles'
import { apiRequest } from '@/lib/http'

export const gamesApi = {
  getAccess: () => apiRequest<GameAccessMap>('/api/games/access'),
}
