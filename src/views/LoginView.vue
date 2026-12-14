<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import GameButton from '@/components/ui/GameButton.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const busy = ref(false)

const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') ? value : '/'
})

async function login() {
  busy.value = true
  try {
    await auth.loginWithGoogle()
    await router.push(redirect.value)
  } catch {
    /* l'errore è mostrato dallo store */
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="page-wrap items-center justify-center">
    <div class="mx-auto w-full max-w-lg rounded-4xl bg-white p-6 shadow-fun ring-1 ring-brand-100 sm:p-8">
      <div class="mb-6 text-center">
        <span class="text-5xl">🔐</span>
        <h1 class="mt-3 text-3xl font-bold text-brand-700">Accedi</h1>
        <p class="mt-2 text-slate-500">
          Accedi con Google per creare e salvare le tue schede didattiche.
        </p>
      </div>

      <p v-if="!auth.configured" class="rounded-2xl bg-fun-amber/15 p-4 text-sm text-slate-700">
        L’accesso non è ancora configurato. Aggiungi le variabili
        <code class="font-bold">VITE_FIREBASE_*</code> al file <code>.env</code>.
      </p>

      <p v-else-if="auth.error" class="rounded-2xl bg-fun-red/10 p-4 text-sm text-fun-red">
        {{ auth.error }}
      </p>

      <GameButton
        variant="primary"
        block
        :disabled="busy || !auth.configured"
        @click="login"
      >
        {{ busy ? 'Accesso…' : 'Continua con Google' }}
      </GameButton>

      <p class="mt-5 text-center text-xs leading-relaxed text-slate-400">
        Non salviamo password, email o dati sensibili. Nel nostro database conserviamo solo
        un identificativo pseudonimo e il livello di permesso del tuo account.
      </p>
    </div>
  </section>
</template>
