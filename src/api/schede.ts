import type {
  ActivityDefinition,
  ActivityInput,
  Sheet,
  SheetInput,
} from '@shared/schema'
import { apiRequest } from '@/lib/http'

export const schedeApi = {
  listActivities: () => apiRequest<ActivityDefinition[]>('/api/activities'),
  getActivity: (id: string) => apiRequest<ActivityDefinition>(`/api/activities/${id}`),
  createActivity: (input: ActivityInput) =>
    apiRequest<ActivityDefinition>('/api/activities', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateActivity: (id: string, input: ActivityInput) =>
    apiRequest<ActivityDefinition>(`/api/activities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteActivity: (id: string) =>
    apiRequest<void>(`/api/activities/${id}`, { method: 'DELETE' }),

  listSheets: () => apiRequest<Sheet[]>('/api/sheets'),
  getSheet: (id: string) => apiRequest<Sheet>(`/api/sheets/${id}`),
  createSheet: (input: SheetInput) =>
    apiRequest<Sheet>('/api/sheets', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateSheet: (id: string, input: SheetInput) =>
    apiRequest<Sheet>(`/api/sheets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  deleteSheet: (id: string) =>
    apiRequest<void>(`/api/sheets/${id}`, { method: 'DELETE' }),
}
