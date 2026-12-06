import { getIdToken } from 'firebase/auth'
import { firebaseAuth } from '@/lib/firebase'

export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (firebaseAuth?.currentUser) {
    try {
      const token = await getIdToken(firebaseAuth.currentUser, true)
      headers.set('Authorization', `Bearer ${token}`)
    } catch {
      /* richiesta anonima */
    }
  }

  const response = await fetch(url, { ...init, headers })

  if (!response.ok) {
    let message = `Errore ${response.status}`
    try {
      const body = (await response.json()) as { error?: string }
      if (body?.error) message = body.error
    } catch {
      /* risposta non JSON: usa il messaggio generico */
    }
    throw new Error(message)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
