<script setup lang="ts">
const links = [
  { to: '/', emoji: '🏠', label: 'Home' },
  { to: '/operazioni', emoji: '🔢', label: 'Operazioni' },
  { to: '/armadio-100', emoji: '🎯', label: 'Armadio del 100' },
  { to: '/tabelline', emoji: '✖️', label: 'Tabelline' },
  { to: '/somme', emoji: '➕', label: 'Somme a memoria' },
  { to: '/schede', emoji: '📄', label: 'Schede didattiche' },
]
</script>

<template>
  <aside class="app-sidebar w-full shrink-0 lg:w-64">
    <nav
      class="sticky top-24 rounded-3xl bg-white/80 p-4 shadow-fun ring-1 ring-brand-100 backdrop-blur"
    >
      <h2 class="mb-3 px-2 font-display text-lg font-bold text-brand-700">Giochi</h2>
      <ul class="space-y-1.5">
        <li v-for="link in links" :key="link.to">
          <RouterLink
            :to="link.to"
            class="flex items-center gap-3 rounded-2xl px-3 py-2.5 font-semibold text-slate-600 transition hover:bg-brand-100 hover:text-brand-700"
            active-class="bg-brand-100 text-brand-700"
            exact-active-class="bg-brand-100 text-brand-700"
          >
            <span class="text-xl">{{ link.emoji }}</span>
            <span>{{ link.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
  </aside>
</template>
