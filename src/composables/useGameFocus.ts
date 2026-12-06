import { onBeforeUnmount, ref } from 'vue'

export const isGameFocused = ref(false)

export function useGameFocus() {
  function setFocused(value: boolean) {
    isGameFocused.value = value
  }

  onBeforeUnmount(() => {
    isGameFocused.value = false
  })

  return { setFocused }
}
