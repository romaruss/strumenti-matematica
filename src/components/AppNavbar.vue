<script setup lang="ts">
withDefaults(defineProps<{ isScrolled?: boolean }>(), { isScrolled: false })
</script>

<template>
  <header
    class="app-navbar sticky top-0 z-30 bg-gradient-to-r from-brand-600 via-brand-500 to-fun-pink text-white shadow-fun transition-all"
    :class="isScrolled ? 'py-2' : 'py-4'"
  >
    <div class="mx-auto flex max-w-6xl items-center gap-3 px-4">
      <RouterLink to="/" class="flex items-center gap-3">
        <span class="animate-float text-3xl">🎓</span>
        <span
          class="font-display font-bold tracking-wide transition-all"
          :class="isScrolled ? 'text-xl' : 'text-2xl sm:text-3xl'"
        >
          Strumenti Matematici
        </span>
      </RouterLink>
    </div>
  </header>
</template>
