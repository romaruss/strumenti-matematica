import { ref, watch, type Ref } from 'vue'

const OVERRIDE_PREFIX = 'campionato-override:'

export function tournamentOverrideKey(key: string): string {
  return `${OVERRIDE_PREFIX}${key}`
}

export function setTournamentOverride(key: string, value: unknown): void {
  try {
    sessionStorage.setItem(tournamentOverrideKey(key), JSON.stringify(value))
  } catch {
    /* storage non disponibile: ignora */
  }
}

export function clearTournamentOverrides(): void {
  try {
    const keys: string[] = []
    for (let index = 0; index < sessionStorage.length; index += 1) {
      const key = sessionStorage.key(index)
      if (key?.startsWith(OVERRIDE_PREFIX)) keys.push(key)
    }
    keys.forEach((key) => sessionStorage.removeItem(key))
  } catch {
    /* storage non disponibile: ignora */
  }
}

/**
 * ref() sincronizzato automaticamente con localStorage.
 * Durante una partita di campionato le modifiche restano in sessionStorage
 * e non sovrascrivono la configurazione normale del gioco.
 *
 *   const sound = usePersistentState('sound', false)
 */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function initialState<T>(
  key: string,
  defaultValue: T,
): { initial: T; overrideActive: boolean } {
  try {
    const stored = localStorage.getItem(key)
    const base = stored !== null ? (JSON.parse(stored) as unknown) : defaultValue
    const override = sessionStorage.getItem(tournamentOverrideKey(key))
    if (override !== null) {
      const parsed = JSON.parse(override) as unknown
      const initial =
        isPlainObject(base) && isPlainObject(parsed)
          ? ({ ...base, ...parsed } as T)
          : (parsed as T)
      return { initial, overrideActive: true }
    }
    return { initial: base as T, overrideActive: false }
  } catch {
    return { initial: defaultValue, overrideActive: false }
  }
}

export function usePersistentState<T>(key: string, defaultValue: T): Ref<T> {
  const { initial, overrideActive } = initialState(key, defaultValue)
  const state = ref(initial) as Ref<T>

  watch(
    state,
    (value) => {
      try {
        const target = overrideActive ? sessionStorage : localStorage
        target.setItem(overrideActive ? tournamentOverrideKey(key) : key, JSON.stringify(value))
      } catch {
        /* quota o storage non disponibile: ignora */
      }
    },
    { deep: true },
  )

  return state
}
