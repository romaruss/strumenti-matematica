import { ref } from 'vue'

const menuOpen = ref(false)

export function useAppMenu() {
  function openMenu() {
    menuOpen.value = true
  }

  function closeMenu() {
    menuOpen.value = false
  }

  function toggleMenu() {
    menuOpen.value = !menuOpen.value
  }

  return { menuOpen, openMenu, closeMenu, toggleMenu }
}
