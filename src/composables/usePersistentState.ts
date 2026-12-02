import { ref, watch, type Ref } from 'vue'

/**
 * ref() sincronizzato automaticamente con localStorage.
 * La configurazione sopravvive al reload della pagina.
 *
 *   const sound = usePersistentState('sound', false)
 */
export function usePersistentState<T>(key: string, defaultValue: T): Ref<T> {
  let initial = defaultValue

  try {
    const stored = localStorage.getItem(key)
    if (stored !== null) {
      initial = JSON.parse(stored) as T
    }
  } catch {
    initial = defaultValue
  }

  const state = ref(initial) as Ref<T>

  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        /* quota o storage non disponibile: ignora */
      }
    },
    { deep: true },
  )

  return state
}
