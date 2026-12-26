<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ADMIN_NAV_ITEMS,
  NAV_ITEMS,
  isNavItemActive,
  type NavItem,
} from '@/config/navigation'
import { MENU_SUBJECTS } from '@/config/subjects'
import { ROLE_LABELS } from '@shared/roles'
import { useAppMenu } from '@/composables/useAppMenu'
import { useAuthStore } from '@/stores/auth'
import { useClassroomsStore } from '@/stores/classrooms'

const route = useRoute()
const auth = useAuthStore()
const classrooms = useClassroomsStore()
const { menuOpen, closeMenu } = useAppMenu()

watch(
  () => auth.isAuthenticated,
  (authenticated) => {
    if (authenticated) void classrooms.load(true)
    else classrooms.reset()
  },
  { immediate: true },
)

const navItems = computed(() =>
  NAV_ITEMS.filter((item) => !item.minRole || auth.canAccess(item.minRole)),
)
const adminItems = computed(() =>
  ADMIN_NAV_ITEMS.filter((item) => !item.minRole || auth.canAccess(item.minRole)),
)
const initial = computed(() => {
  const name = auth.firebaseUser?.displayName?.trim()
  return (name?.slice(0, 1) || 'U').toUpperCase()
})
const roleLabel = computed(() => ROLE_LABELS[auth.role])

function active(item: NavItem) {
  return isNavItemActive(item, route)
}

function unavailable(item: NavItem) {
  return item.requiresClass === true && classrooms.loaded && classrooms.classes.length === 0
}

function destination(item: NavItem) {
  return unavailable(item) ? '/classi' : item.to
}

function accessibleLabel(item: NavItem) {
  return unavailable(item) ? `${item.label}: crea una classe` : item.label
}

function itemTitle(item: NavItem) {
  return unavailable(item) ? 'Crea una classe per usare Estrazione nomi' : item.label
}

function logout() {
  closeMenu()
  void auth.logout()
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div
        v-if="menuOpen"
        class="fixed inset-0 z-[100] flex justify-end bg-slate-900/45 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-label="Menu principale"
        @click.self="closeMenu"
      >
        <div class="flex h-full w-full max-w-md flex-col bg-[#f7f5ff] shadow-2xl">
          <header
            class="flex shrink-0 items-center gap-3 bg-gradient-to-r from-brand-600 via-brand-500 to-fun-pink px-4 py-3 text-white"
          >
            <span class="text-3xl" aria-hidden="true">🎓</span>
            <div class="min-w-0">
              <p class="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">
                Strumenti Didattici
              </p>
              <p class="truncate font-display text-xl font-bold">Menu</p>
            </div>
            <button
              type="button"
              class="ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-xl font-bold transition hover:bg-white/25"
              aria-label="Chiudi il menu"
              @click="closeMenu"
            >
              X
            </button>
          </header>

          <div class="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4">
            <section class="app-card p-3.5">
              <template v-if="auth.isAuthenticated">
                <div class="flex items-center gap-3">
                  <div
                    class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-lg font-bold text-white"
                  >
                    {{ initial }}
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="truncate font-display font-bold text-slate-800">
                      {{ auth.firebaseUser?.displayName ?? 'Account' }}
                    </p>
                    <p class="text-xs font-bold uppercase tracking-wide text-brand-500">
                      {{ roleLabel }}
                    </p>
                  </div>
                  <button
                    type="button"
                    class="min-h-[2.5rem] rounded-2xl bg-white px-3 py-2 text-sm font-bold text-slate-600 ring-1 ring-brand-100 transition hover:bg-fun-red/10 hover:text-fun-red"
                    @click="logout"
                  >
                    Esci
                  </button>
                </div>
              </template>
              <template v-else>
                <RouterLink
                  to="/login"
                  class="flex min-h-[2.75rem] items-center justify-center rounded-2xl bg-brand-600 px-4 py-2 font-bold text-white shadow-fun"
                  @click="closeMenu"
                >
                  🔐 Accedi con Google
                </RouterLink>
              </template>
            </section>

            <section>
              <h2 class="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                Materie
              </h2>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <RouterLink
                  v-for="subject in MENU_SUBJECTS"
                  :key="subject.value"
                  :to="{ path: '/', query: { subject: subject.value } }"
                  class="flex min-h-[2.75rem] items-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm font-bold text-slate-600 ring-1 ring-brand-100 transition hover:bg-brand-50 hover:text-brand-700"
                  @click="closeMenu"
                >
                  <span class="text-lg" aria-hidden="true">{{ subject.emoji }}</span>
                  <span class="truncate">{{ subject.label }}</span>
                </RouterLink>
                <RouterLink
                  to="/"
                  class="col-span-2 flex min-h-[2.75rem] items-center justify-center gap-2 rounded-2xl bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700 transition hover:bg-brand-100 sm:col-span-3"
                  @click="closeMenu"
                >
                  🎲 Tutti i giochi
                </RouterLink>
              </div>
            </section>

            <section>
              <h2 class="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                Naviga
              </h2>
              <div class="grid gap-2">
                <RouterLink
                  v-for="item in navItems"
                  :key="item.id"
                  :to="destination(item)"
                  class="flex min-h-[3rem] items-center gap-3 rounded-2xl px-3 py-2 font-bold transition"
                  :class="
                    unavailable(item)
                      ? 'bg-slate-50 text-slate-300 ring-1 ring-slate-200 hover:bg-slate-100'
                      : active(item)
                        ? 'bg-brand-600 text-white shadow-fun'
                        : 'bg-white text-slate-600 ring-1 ring-brand-100 hover:bg-brand-50 hover:text-brand-700'
                  "
                  :title="itemTitle(item)"
                  :aria-label="accessibleLabel(item)"
                  @click="closeMenu"
                >
                  <span class="text-xl" aria-hidden="true">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                  <span
                    v-if="unavailable(item)"
                    class="ml-auto text-xs font-bold text-slate-400"
                  >
                    Crea classe
                  </span>
                  <span v-else class="ml-auto text-lg opacity-60" aria-hidden="true">›</span>
                </RouterLink>
              </div>
            </section>

            <a
              href="https://github.com/romaruss/limee"
              target="_blank"
              rel="noopener noreferrer"
              class="flex min-h-[3rem] items-center gap-3 rounded-2xl bg-amber-50 px-3 py-2 font-bold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
              @click="closeMenu"
            >
              <span class="text-xl" aria-hidden="true">⭐</span>
              <span>Metti una stella su GitHub</span>
              <span class="ml-auto text-lg opacity-60" aria-hidden="true">↗</span>
            </a>

            <section v-if="adminItems.length">
              <h2 class="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-slate-400">
                Gestione
              </h2>
              <div class="grid gap-2">
                <RouterLink
                  v-for="item in adminItems"
                  :key="item.id"
                  :to="item.to"
                  class="flex min-h-[3rem] items-center gap-3 rounded-2xl px-3 py-2 font-bold transition"
                  :class="
                    active(item)
                      ? 'bg-brand-600 text-white shadow-fun'
                      : 'bg-white text-slate-600 ring-1 ring-brand-100 hover:bg-brand-50 hover:text-brand-700'
                  "
                  @click="closeMenu"
                >
                  <span class="text-xl" aria-hidden="true">{{ item.icon }}</span>
                  <span>{{ item.label }}</span>
                  <span class="ml-auto text-lg opacity-60" aria-hidden="true">›</span>
                </RouterLink>
              </div>
            </section>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-enter-active > div,
.drawer-leave-active > div {
  transition: transform 0.24s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
.drawer-enter-from > div,
.drawer-leave-to > div {
  transform: translateX(100%);
}
</style>
