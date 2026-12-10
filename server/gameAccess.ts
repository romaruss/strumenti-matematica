import { isAccessRole, type GameAccessMap } from '../shared/roles'
import { db } from './db'

const SETTINGS_KEY = 'game_access_v1'

export function getGameAccess(): GameAccessMap {
  const row = db
    .prepare('SELECT value FROM settings WHERE key = ?')
    .get(SETTINGS_KEY) as { value: string } | undefined
  if (!row) return {}

  try {
    const parsed = JSON.parse(row.value) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}

    const access: GameAccessMap = {}
    for (const [path, role] of Object.entries(parsed)) {
      if (path.trim() && isAccessRole(role)) access[path] = role
    }
    return access
  } catch {
    return {}
  }
}

export function setGameAccess(access: GameAccessMap): GameAccessMap {
  db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
  ).run(SETTINGS_KEY, JSON.stringify(access))
  return getGameAccess()
}
