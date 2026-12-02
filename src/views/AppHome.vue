<script setup lang="ts">
import GameCard from '@/components/ui/GameCard.vue'

const games = [
  {
    to: '/operazioni',
    emoji: '🔢',
    title: 'Operazioni',
    description: 'Addizioni, sottrazioni, moltiplicazioni e divisioni a tempo.',
    color: 'from-fun-blue to-brand-500',
  },
  {
    to: '/armadio-100',
    emoji: '🎯',
    title: 'Armadio del 100',
    description: 'Estrai i numeri nascosti nella griglia del 100.',
    color: 'from-fun-green to-fun-teal',
  },
  {
    to: '/tabelline',
    emoji: '✖️',
    title: 'Tabelline',
    description: 'Allena le tabelline dal 2 al 9.',
    color: 'from-fun-pink to-fun-purple',
  },
  {
    to: '/somme',
    emoji: '➕',
    title: 'Somme a memoria',
    description: 'Amici del 10, numeri uguali e somme entro il 20.',
    color: 'from-fun-amber to-fun-orange',
  },
]
</script>

<template>
  <section class="page-wrap">
    <div class="mb-8 text-center">
      <h1 class="text-4xl font-bold text-brand-700 sm:text-5xl">Scegli un gioco! 🎈</h1>
      <p class="mt-2 text-lg text-slate-500">Impara la matematica divertendoti</p>
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <GameCard v-for="game in games" :key="game.to" v-bind="game" />
    </div>
  </section>
</template>
