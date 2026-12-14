import type {
  Classroom,
  ClassroomInput,
  MatchResultInput,
  Tournament,
  TournamentCreateInput,
  TournamentSummary,
} from '@shared/tournament'
import { apiRequest } from '@/lib/http'

export const classroomApi = {
  list: () => apiRequest<Classroom[]>('/api/classrooms'),
  create: (input: ClassroomInput) =>
    apiRequest<Classroom>('/api/classrooms', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  update: (id: string, input: ClassroomInput) =>
    apiRequest<Classroom>(`/api/classrooms/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),
  remove: (id: string) =>
    apiRequest<void>(`/api/classrooms/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
}

export const tournamentsApi = {
  list: () => apiRequest<TournamentSummary[]>('/api/tournaments'),
  get: (id: string) =>
    apiRequest<Tournament>(`/api/tournaments/${encodeURIComponent(id)}`),
  create: (input: TournamentCreateInput) =>
    apiRequest<Tournament>('/api/tournaments', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  rename: (id: string, name: string) =>
    apiRequest<Tournament>(`/api/tournaments/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),
  remove: (id: string) =>
    apiRequest<void>(`/api/tournaments/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  startMatch: (id: string, matchId: string) =>
    apiRequest<Tournament>(
      `/api/tournaments/${encodeURIComponent(id)}/matches/${encodeURIComponent(matchId)}/start`,
      { method: 'POST' },
    ),
  setMatchGame: (id: string, matchId: string, gameIndex: number, gameKey: string) =>
    apiRequest<Tournament>(
      `/api/tournaments/${encodeURIComponent(id)}/matches/${encodeURIComponent(matchId)}/game`,
      {
        method: 'POST',
        body: JSON.stringify({ gameIndex, gameKey }),
      },
    ),
  reportResult: (id: string, matchId: string, input: MatchResultInput) =>
    apiRequest<Tournament>(
      `/api/tournaments/${encodeURIComponent(id)}/matches/${encodeURIComponent(matchId)}/result`,
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    ),
}
