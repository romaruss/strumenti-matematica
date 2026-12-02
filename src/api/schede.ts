import type {
  ActivityDefinition,
  ActivityInput,
  Sheet,
  SheetInput,
} from '@shared/schema'

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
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

export const schedeApi = {
  listActivities: () => request<ActivityDefinition[]>('/api/activities'),
  getActivity: (id: string) => request<ActivityDefinition>(`/api/activities/${id}`),
  createActivity: (input: ActivityInput) =>
    request<ActivityDefinition>('/api/activities', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateActivity: (id: string, input: ActivityInput) =>
    request<ActivityDefinition>(`/api/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteActivity: (id: string) =>
    request<void>(`/api/activities/${id}`, { method: 'DELETE' }),

  listSheets: () => request<Sheet[]>('/api/sheets'),
  getSheet: (id: string) => request<Sheet>(`/api/sheets/${id}`),
  createSheet: (input: SheetInput) =>
    request<Sheet>('/api/sheets', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateSheet: (id: string, input: SheetInput) =>
    request<Sheet>(`/api/sheets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteSheet: (id: string) =>
    request<void>(`/api/sheets/${id}`, { method: 'DELETE' }),
}
