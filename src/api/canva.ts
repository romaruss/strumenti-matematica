import type { ActivityDefinition, ActivityMetadata } from '@shared/schema'
import { getIdToken } from 'firebase/auth'
import { firebaseAuth } from '@/lib/firebase'

export interface CanvaStatus {
  configured: boolean
  connected: boolean
  authRequired: boolean
  authorized: boolean
  redirectUri: string
  appBaseUrl: string
}

export interface CanvaDesign {
  id: string
  title: string
  thumbnailUrl?: string
  pageCount?: number
  updatedAt?: string
  viewUrl?: string
  editUrl?: string
}

export interface CanvaDesignList {
  items: CanvaDesign[]
  continuation?: string
}

export interface CanvaAssetSummary {
  id: string
  format: 'png' | 'pdf'
  mimeType: string
  page: number
  totalPages: number
  url: string
}

export interface CanvaImportInput {
  designId: string
  title?: string
  format: 'png' | 'pdf'
  pages?: number[]
  subject?: ActivityMetadata['subject']
  grade?: number[]
  tags?: string[]
}

export interface CanvaImportResult {
  activities: ActivityDefinition[]
  assets: CanvaAssetSummary[]
  pdfAsset?: CanvaAssetSummary
}

let adminToken = ''
try {
  adminToken = sessionStorage.getItem('canva_admin_token') ?? ''
} catch {
  /* sessionStorage non disponibile */
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  headers.set('Content-Type', 'application/json')
  if (adminToken) headers.set('X-Canva-Admin-Token', adminToken)
  if (firebaseAuth?.currentUser) {
    try {
      const token = await getIdToken(firebaseAuth.currentUser, true)
      headers.set('Authorization', `Bearer ${token}`)
    } catch {
      /* richiesta senza token Firebase */
    }
  }

  const response = await fetch(url, {
    ...init,
    headers,
  })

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

export const canvaApi = {
  setAdminToken: (token: string) => {
    adminToken = token.trim()
    try {
      if (adminToken) sessionStorage.setItem('canva_admin_token', adminToken)
      else sessionStorage.removeItem('canva_admin_token')
    } catch {
      /* sessionStorage non disponibile */
    }
  },
  hasAdminToken: () => Boolean(adminToken),
  status: () => request<CanvaStatus>('/api/canva/status'),
  connect: () => request<{ authorizationUrl: string }>('/api/canva/connect'),
  disconnect: () => request<{ ok: boolean }>('/api/canva/disconnect', { method: 'POST' }),
  listDesigns: (query?: string, continuation?: string) => {
    const params = new URLSearchParams()
    if (query?.trim()) params.set('query', query.trim())
    if (continuation) params.set('continuation', continuation)
    const suffix = params.toString()
    return request<CanvaDesignList>(`/api/canva/designs${suffix ? `?${suffix}` : ''}`)
  },
  importDesign: (input: CanvaImportInput) =>
    request<CanvaImportResult>('/api/canva/import', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  assetUrl: (id: string) => `/api/canva/assets/${id}`,
}
