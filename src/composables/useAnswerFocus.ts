import { nextTick, onBeforeUnmount } from 'vue'

export function useAnswerFocus() {
  const inputs = new Map<number, HTMLInputElement>()
  let pendingPlayerId: number | null = null
  let focusScheduled = false

  function bindInput(playerId: number, element: unknown) {
    if (element instanceof HTMLInputElement) {
      inputs.set(playerId, element)
      return
    }
    inputs.delete(playerId)
  }

  function focusInput(playerId: number) {
    if (focusScheduled) {
      if (pendingPlayerId === null || playerId < pendingPlayerId) {
        pendingPlayerId = playerId
      }
      return
    }

    focusScheduled = true
    pendingPlayerId = playerId
    void nextTick(() => {
      const targetId = pendingPlayerId
      pendingPlayerId = null
      focusScheduled = false
      if (targetId === null) return
      const input = inputs.get(targetId)
      if (!input || !document.contains(input) || input.disabled) return
      input.focus({ preventScroll: true })
    })
  }

  onBeforeUnmount(() => {
    inputs.clear()
  })

  return { bindInput, focusInput }
}
