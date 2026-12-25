import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  getIdToken,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { createGoogleProvider, firebaseAuth, firebaseConfigured } from '@/lib/firebase'
import {
  roleAtLeast,
  type AccessRole,
  type UserRole,
} from '@shared/roles'

interface MeResponse {
  uid: string
  role: UserRole
}

class BackendUnavailableError extends Error {}

export const useAuthStore = defineStore('auth', () => {
  const firebaseUser = ref<User | null>(null)
  const uid = ref('')
  const role = ref<AccessRole>('public')
  const loading = ref(true)
  const error = ref('')
  const configured = firebaseConfigured

  let initialized = false
  let readyPromise: Promise<void> | null = null
  let resolveReady: (() => void) | null = null

  function prepareReady(): Promise<void> {
    if (!readyPromise) {
      readyPromise = new Promise((resolve) => {
        resolveReady = resolve
      })
    }
    return readyPromise
  }

  function markReady() {
    loading.value = false
    resolveReady?.()
    resolveReady = null
  }

  async function loadMe() {
    if (!firebaseAuth?.currentUser) {
      uid.value = ''
      role.value = 'public'
      return
    }

    let token = ''
    try {
      token = await getIdToken(firebaseAuth.currentUser, true)
    } catch {
      throw new BackendUnavailableError('Backend non disponibile.')
    }
    let response: Response
    try {
      response = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch {
      throw new BackendUnavailableError('Backend non disponibile.')
    }
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        let message = 'Sessione non valida.'
        try {
          const body = (await response.json()) as { error?: string }
          if (body.error) message = body.error
        } catch {
          /* risposta non JSON */
        }
        throw new Error(message)
      }
      throw new BackendUnavailableError('Backend non disponibile.')
    }
    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('application/json')) {
      throw new BackendUnavailableError('Backend non disponibile.')
    }

    const data = (await response.json()) as MeResponse
    uid.value = data.uid
    role.value = data.role
  }

  function init(): Promise<void> {
    const ready = prepareReady()
    if (initialized) return ready
    initialized = true

    const auth = firebaseAuth
    if (!firebaseConfigured || !auth) {
      markReady()
      return ready
    }

    onAuthStateChanged(auth, async (user) => {
      firebaseUser.value = user
      if (!user) {
        uid.value = ''
        role.value = 'public'
        markReady()
        return
      }

      try {
        await loadMe()
        error.value = ''
      } catch (err) {
        if (err instanceof BackendUnavailableError) {
          uid.value = user.uid
          role.value = 'registered'
          error.value = ''
          return
        }
        error.value = err instanceof Error ? err.message : 'Errore di autenticazione.'
        uid.value = ''
        role.value = 'public'
        firebaseUser.value = null
        await signOut(auth).catch(() => undefined)
      } finally {
        markReady()
      }
    })

    return ready
  }

  async function waitUntilReady(): Promise<void> {
    await init()
  }

  async function loginWithGoogle(): Promise<void> {
    if (!firebaseAuth || !firebaseConfigured) {
      throw new Error(
        'Autenticazione non configurata: aggiungi le variabili VITE_FIREBASE_*.',
      )
    }

    error.value = ''
    try {
      const credential = await signInWithPopup(firebaseAuth, createGoogleProvider())
      firebaseUser.value = credential.user
      try {
        await loadMe()
      } catch (err) {
        if (err instanceof BackendUnavailableError) {
          uid.value = credential.user.uid
          role.value = 'registered'
          error.value = ''
          return
        }
        throw err
      }
    } catch (err) {
      error.value =
        err instanceof Error ? err.message.replace('Firebase: ', '') : 'Accesso non riuscito.'
      throw err
    }
  }

  async function logout(): Promise<void> {
    if (firebaseAuth) await signOut(firebaseAuth)
    firebaseUser.value = null
    uid.value = ''
    role.value = 'public'
    error.value = ''
  }

  async function getToken(): Promise<string> {
    if (!firebaseAuth?.currentUser) return ''
    try {
      return await getIdToken(firebaseAuth.currentUser, true)
    } catch {
      return ''
    }
  }

  const isAuthenticated = computed(() => Boolean(uid.value) && role.value !== 'public')

  function canAccess(required: AccessRole): boolean {
    return roleAtLeast(role.value, required)
  }

  return {
    firebaseUser,
    uid,
    role,
    loading,
    error,
    configured,
    isAuthenticated,
    init,
    waitUntilReady,
    loginWithGoogle,
    logout,
    getToken,
    canAccess,
  }
})
