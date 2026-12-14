<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { adminApi, type AdminUser } from '@/api/admin'
import { useAuthStore } from '@/stores/auth'
import {
  ROLE_LABELS,
  USER_ROLES,
  type UserRole,
} from '@shared/roles'
import GameButton from '@/components/ui/GameButton.vue'

const auth = useAuthStore()
const users = ref<AdminUser[]>([])
const drafts = ref<Record<string, UserRole>>({})
const loading = ref(true)
const busy = ref('')
const error = ref('')
const notice = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    users.value = await adminApi.listUsers()
    drafts.value = Object.fromEntries(
      users.value.map((user) => [user.uid, user.role]),
    ) as Record<string, UserRole>
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di caricamento.'
  } finally {
    loading.value = false
  }
}

async function save(user: AdminUser) {
  const role = drafts.value[user.uid]
  if (!role || role === user.role) return

  busy.value = user.uid
  error.value = ''
  notice.value = ''
  try {
    const updated = await adminApi.updateRole(user.uid, role)
    Object.assign(user, updated)
    notice.value = 'Ruolo aggiornato.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Errore di aggiornamento.'
  } finally {
    busy.value = ''
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <header class="page-toolbar">
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          Utenti e permessi 👥
        </h1>
        <p class="hidden truncate text-sm text-slate-500 lg:block">
          Gestisci i livelli di accesso senza conservare dati personali.
        </p>
      </div>
      <div class="flex shrink-0 flex-wrap gap-2">
        <RouterLink to="/admin/giochi">
          <GameButton variant="ghost">🎮 Visibilità giochi</GameButton>
        </RouterLink>
        <RouterLink to="/schede">
          <GameButton variant="ghost">Schede</GameButton>
        </RouterLink>
      </div>
    </header>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 text-fun-red">{{ error }}</p>
    <p v-if="notice" class="mb-4 rounded-2xl bg-fun-green/10 p-3 text-fun-green">
      {{ notice }}
    </p>
    <p v-if="loading" class="text-slate-500">Caricamento…</p>

    <div v-else class="space-y-3">
      <p v-if="users.length === 0" class="text-slate-500">
        Nessun utente registrato. Il primo accesso crea automaticamente l’account.
      </p>

      <article
        v-for="user in users"
        :key="user.uid"
        class="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-4 shadow-fun ring-1 ring-brand-100"
      >
        <div class="min-w-0">
          <p class="font-mono text-sm font-bold text-slate-700">
            {{ user.uid.slice(0, 12) }}…
            <span v-if="user.uid === auth.uid" class="text-brand-500">(tu)</span>
          </p>
          <p class="text-xs text-slate-400">
            Creato {{ formatDate(user.createdAt) }} · aggiornato
            {{ formatDate(user.updatedAt) }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="drafts[user.uid]"
            class="rounded-2xl border-2 border-brand-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-brand-500"
            :disabled="user.uid === auth.uid || busy === user.uid"
          >
            <option v-for="role in USER_ROLES" :key="role" :value="role">
              {{ ROLE_LABELS[role] }}
            </option>
          </select>
          <GameButton
            variant="secondary"
            size="sm"
            :disabled="
              user.uid === auth.uid ||
              busy === user.uid ||
              drafts[user.uid] === user.role
            "
            @click="save(user)"
          >
            {{ busy === user.uid ? 'Salvo…' : 'Salva' }}
          </GameButton>
        </div>
      </article>

      <p class="pt-2 text-xs leading-relaxed text-slate-400">
        Conserviamo solo l’identificativo Firebase e il ruolo. Email, nome e password restano
        gestiti da Firebase e non vengono copiati nel nostro database.
      </p>
    </div>
  </section>
</template>
