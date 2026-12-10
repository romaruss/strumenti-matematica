import { defineStore } from 'pinia'
import { ref } from 'vue'
import { roleAtLeast, type AccessRole, type GameAccessMap } from '@shared/roles'
import { gamesApi } from '@/api/games'
import { useAuthStore } from '@/stores/auth'

function normalizePath(path: string): string {
  const clean = path.split('?')[0]?.split('#')[0] ?? path
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean
}

export const useGameAccessStore = defineStore('gameAccess', () => {
  const rules = ref<GameAccessMap>({})
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref('')
  let loadPromise: Promise<void> | null = null

  async function load(force = false): Promise<void> {
    if (loaded.value && !force) return
    if (loadPromise) return loadPromise

    loading.value = true
    error.value = ''
    loadPromise = gamesApi
      .getAccess()
      .then((data) => {
        rules.value = data
        loaded.value = true
      })
      .catch((err: unknown) => {
        rules.value = {}
        error.value = err instanceof Error ? err.message : 'Impossibile caricare la visibilità'
      })
      .finally(() => {
        loading.value = false
        loadPromise = null
      })

    return loadPromise
  }

  function levelFor(path: string): AccessRole {
    return rules.value[normalizePath(path)] ?? 'public'
  }

  function canAccessGame(path: string): boolean {
    const auth = useAuthStore()
    return roleAtLeast(auth.role, levelFor(path))
  }

  return { rules, loading, loaded, error, load, levelFor, canAccessGame }
})
