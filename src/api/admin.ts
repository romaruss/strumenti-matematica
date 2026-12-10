import type { GameAccessMap, UserRole } from '@shared/roles'
import { apiRequest } from '@/lib/http'

export interface AdminUser {
  uid: string
  role: UserRole
  createdAt: string
  updatedAt: string
}

export const adminApi = {
  listUsers: () => apiRequest<AdminUser[]>('/api/admin/users'),
  updateRole: (uid: string, role: UserRole) =>
    apiRequest<AdminUser>(`/api/admin/users/${encodeURIComponent(uid)}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  getGameAccess: () => apiRequest<GameAccessMap>('/api/admin/games/access'),
  updateGameAccess: (access: GameAccessMap) =>
    apiRequest<GameAccessMap>('/api/admin/games/access', {
      method: 'PUT',
      body: JSON.stringify({ access }),
    }),
}
