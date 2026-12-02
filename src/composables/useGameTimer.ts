import { onBeforeUnmount, ref } from 'vue'

export interface UseGameTimerOptions {
  /** Durata iniziale in secondi (default 10) */
  duration?: number
  /** Frequenza di aggiornamento in ms (default 100) */
  tickMs?: number
  /** Chiamato quando il timer arriva a zero */
  onTimeout?: () => void
  /** Chiamato ad ogni tick con progresso (0-100) e secondi rimanenti */
  onTick?: (progress: number, remaining: number) => void
}

/**
 * Motore del timer riutilizzabile da tutti i minigiochi.
 *
 * Uso tipico:
 *   const timer = useGameTimer({ onTimeout: nextQuestion })
 *   timer.start(10)   // avvia 10 secondi
 *   timer.stop()      // ferma
 *   timer.reset()     // riporta a 100% senza avviare
 */
export function useGameTimer(options: UseGameTimerOptions = {}) {
  const duration = ref(options.duration ?? 10)
  const remaining = ref(options.duration ?? 10)
  const progress = ref(100)
  const isRunning = ref(false)

  const tickMs = options.tickMs ?? 100
  let handle: ReturnType<typeof setInterval> | null = null

  function clear() {
    if (handle !== null) {
      clearInterval(handle)
      handle = null
    }
  }

  function start(durationSeconds?: number) {
    clear()
    if (durationSeconds !== undefined) {
      duration.value = Math.max(1, durationSeconds)
    }
    remaining.value = duration.value
    progress.value = 100
    isRunning.value = true

    const totalMs = duration.value * 1000
    const startedAt = Date.now()

    handle = setInterval(() => {
      const elapsed = Date.now() - startedAt
      const ratio = Math.min(elapsed / totalMs, 1)
      progress.value = 100 * (1 - ratio)
      remaining.value = Math.max(0, Math.ceil(duration.value * (1 - ratio)))
      options.onTick?.(progress.value, remaining.value)

      if (ratio >= 1) {
        clear()
        isRunning.value = false
        options.onTimeout?.()
      }
    }, tickMs)
  }

  function stop() {
    clear()
    isRunning.value = false
  }

  function reset() {
    clear()
    isRunning.value = false
    remaining.value = duration.value
    progress.value = 100
  }

  onBeforeUnmount(clear)

  return { duration, remaining, progress, isRunning, start, stop, reset }
}
