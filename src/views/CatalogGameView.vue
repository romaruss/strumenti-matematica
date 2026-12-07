<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import CatalogMelody from '@/components/catalog/CatalogMelody.vue'
import CatalogQuiz from '@/components/catalog/CatalogQuiz.vue'
import CatalogWordsearch from '@/components/catalog/CatalogWordsearch.vue'
import { CATALOG_CONTENT } from '@/config/catalogContent'
import { CATALOG_GAMES } from '@/config/catalogGames'

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ''))
const game = computed(() => CATALOG_GAMES.find((item) => item.slug === slug.value) ?? null)
const content = computed(() => (game.value ? (CATALOG_CONTENT[game.value.slug] ?? null) : null))

const quiz = computed(() => {
  if (!game.value || !content.value) return null
  if (game.value.kind !== 'quiz' || content.value.kind !== 'quiz') return null
  return { game: game.value, content: content.value }
})

const melody = computed(() => {
  if (!game.value || !content.value) return null
  if (game.value.kind !== 'melody' || content.value.kind !== 'melody') return null
  return { game: game.value }
})

const wordsearch = computed(() => {
  if (!game.value || !content.value) return null
  if (game.value.kind !== 'wordsearch' || content.value.kind !== 'wordsearch') return null
  return { game: game.value, content: content.value }
})
</script>

<template>
  <CatalogQuiz v-if="quiz" :game="quiz.game" :content="quiz.content" />
  <CatalogMelody v-else-if="melody" :game="melody.game" />
  <CatalogWordsearch v-else-if="wordsearch" :game="wordsearch.game" :content="wordsearch.content" />
  <section v-else class="page-wrap">
    <div class="card-fun mx-auto max-w-xl text-center">
      <p class="text-5xl">🧭</p>
      <h1 class="mt-3 font-display text-3xl font-bold text-brand-700">Gioco non trovato</h1>
      <p class="mt-2 text-slate-500">
        Questo gioco non esiste oppure è stato spostato. Torna al catalogo per scegliere un’altra
        sfida.
      </p>
      <RouterLink
        to="/"
        class="mt-5 inline-flex rounded-2xl bg-brand-600 px-5 py-2.5 font-display font-semibold text-white shadow-fun transition hover:bg-brand-700"
      >
        ← Torna ai giochi
      </RouterLink>
    </div>
  </section>
</template>
