/**
 * SkillBridge API client.
 *
 * Every function maps 1:1 to a Django REST Framework endpoint. When
 * NEXT_PUBLIC_API_URL is set (e.g. http://localhost:8000), requests go to the
 * Django backend with a JWT bearer token. When it is not set, an in-memory
 * mock database is used so the UI can be developed and demoed standalone.
 */
import * as mock from '@/lib/mock-data'
import type {
  AdminStats,
  AppNotification,
  AuthResponse,
  ChatMessage,
  Conversation,
  DashboardStats,
  ExchangeRequest,
  Mentor,
  MentorshipRequest,
  Quiz,
  QuizAttempt,
  RequestStatus,
  Resource,
  ResourceType,
  Session,
  Skill,
  Student,
} from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')
export const isMockMode = !API_URL

const TOKEN_KEY = 'skillbridge_access_token'
const REFRESH_KEY = 'skillbridge_refresh_token'

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown,
  ) {
    super(message)
  }
}

export const tokenStore = {
  get: () => (typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (access: string, refresh: string) => {
    window.localStorage.setItem(TOKEN_KEY, access)
    window.localStorage.setItem(REFRESH_KEY, refresh)
  },
  clear: () => {
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(REFRESH_KEY)
  },
}

async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get()
  const isFormData = init.body instanceof FormData
  const res = await fetch(`${API_URL}/api${path}`, {
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  if (!res.ok) {
    const details = await res.json().catch(() => undefined)
    const message =
      (details && typeof details === 'object' && 'detail' in details && String(details.detail)) ||
      `Request failed (${res.status})`
    throw new ApiError(message, res.status, details)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

async function fromMock<T>(produce: () => T): Promise<T> {
  await wait()
  return structuredClone(produce())
}

const json = (body: unknown) => JSON.stringify(body)
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const authApi = {
  login: (email: string, password: string) =>
    isMockMode
      ? fromMock<AuthResponse>(() => {
          const user = mock.students.find((s) => s.id === mock.CURRENT_USER_ID)!
          return {
            access: 'mock-access',
            refresh: 'mock-refresh',
            user: { id: user.id, name: user.name, email: email || user.email, role: user.role },
          }
        })
      : http<AuthResponse>('/auth/login/', { method: 'POST', body: json({ email, password }) }),

  register: (payload: { name: string; email: string; college: string; password: string }) =>
    isMockMode
      ? fromMock<AuthResponse>(() => ({
          access: 'mock-access',
          refresh: 'mock-refresh',
          user: { id: mock.CURRENT_USER_ID, name: payload.name, email: payload.email, role: 'student' },
        }))
      : http<AuthResponse>('/auth/register/', { method: 'POST', body: json(payload) }),

  forgotPassword: (email: string) =>
    isMockMode
      ? fromMock(() => ({ detail: `Reset link sent to ${email}` }))
      : http<{ detail: string }>('/auth/password-reset/', { method: 'POST', body: json({ email }) }),

  resetPassword: (token: string, password: string) =>
    isMockMode
      ? fromMock(() => ({ detail: 'Password updated' }))
      : http<{ detail: string }>('/auth/password-reset/confirm/', {
          method: 'POST',
          body: json({ token, password }),
        }),
}

export const studentsApi = {
  me: () =>
    isMockMode
      ? fromMock(() => mock.students.find((s) => s.id === mock.CURRENT_USER_ID)!)
      : http<Student>('/students/me/'),

  updateMe: (patch: Partial<Student>) =>
    isMockMode
      ? fromMock(() => {
          const me = mock.students.find((s) => s.id === mock.CURRENT_USER_ID)!
          Object.assign(me, patch)
          return me
        })
      : http<Student>('/students/me/', { method: 'PATCH', body: json(patch) }),

  list: () => (isMockMode ? fromMock(() => mock.students) : http<Student[]>('/students/')),

  setStatus: (id: string, status: Student['status']) =>
    isMockMode
      ? fromMock(() => {
          const s = mock.students.find((x) => x.id === id)
          if (s) s.status = status
          return s
        })
      : http<Student>(`/admin/users/${id}/`, { method: 'PATCH', body: json({ status }) }),

  remove: (id: string) =>
    isMockMode
      ? fromMock(() => {
          const index = mock.students.findIndex((x) => x.id === id)
          if (index >= 0) mock.students.splice(index, 1)
          return null
        })
      : http<null>(`/admin/users/${id}/`, { method: 'DELETE' }),
}

export const dashboardApi = {
  stats: () => (isMockMode ? fromMock(() => mock.dashboardStats) : http<DashboardStats>('/dashboard/')),
}

export const skillsApi = {
  list: () => (isMockMode ? fromMock(() => mock.skills) : http<Skill[]>('/skills/')),
  create: (skill: Omit<Skill, 'id' | 'rating' | 'learners'>) =>
    isMockMode
      ? fromMock(() => {
          const created: Skill = { ...skill, id: uid('s'), rating: 0, learners: 0 }
          mock.skills.unshift(created)
          return created
        })
      : http<Skill>('/skills/', { method: 'POST', body: json(skill) }),
  remove: (id: string) =>
    isMockMode
      ? fromMock(() => {
          const index = mock.skills.findIndex((s) => s.id === id)
          if (index >= 0) mock.skills.splice(index, 1)
          return null
        })
      : http<null>(`/skills/${id}/`, { method: 'DELETE' }),
}

export const exchangesApi = {
  list: () => (isMockMode ? fromMock(() => mock.exchanges) : http<ExchangeRequest[]>('/exchanges/')),
  create: (payload: { partnerId: string; offer: string; want: string; message: string }) =>
    isMockMode
      ? fromMock(() => {
          const created: ExchangeRequest = {
            ...payload,
            id: uid('e'),
            status: 'pending',
            direction: 'outgoing',
            createdAt: new Date().toISOString().slice(0, 10),
            progress: 0,
          }
          mock.exchanges.unshift(created)
          return created
        })
      : http<ExchangeRequest>('/exchanges/', { method: 'POST', body: json(payload) }),
  update: (id: string, patch: { status?: RequestStatus; progress?: number }) =>
    isMockMode
      ? fromMock(() => {
          const ex = mock.exchanges.find((e) => e.id === id)
          if (ex) Object.assign(ex, patch)
          return ex
        })
      : http<ExchangeRequest>(`/exchanges/${id}/`, { method: 'PATCH', body: json(patch) }),
}

export const mentorsApi = {
  list: () => (isMockMode ? fromMock(() => mock.mentors) : http<Mentor[]>('/mentors/')),
}

export const mentorshipsApi = {
  list: () =>
    isMockMode ? fromMock(() => mock.mentorships) : http<MentorshipRequest[]>('/mentorships/'),
  create: (payload: { mentorId: string; topic: string; message: string; slot: string }) =>
    isMockMode
      ? fromMock(() => {
          const created: MentorshipRequest = {
            id: uid('r'),
            personId: payload.mentorId,
            personType: 'mentor',
            topic: payload.topic,
            message: payload.message,
            status: 'pending',
            direction: 'outgoing',
            createdAt: new Date().toISOString().slice(0, 10),
          }
          mock.mentorships.unshift(created)
          return created
        })
      : http<MentorshipRequest>('/mentorships/', { method: 'POST', body: json(payload) }),
  updateStatus: (id: string, status: RequestStatus) =>
    isMockMode
      ? fromMock(() => {
          const r = mock.mentorships.find((m) => m.id === id)
          if (r) r.status = status
          return r
        })
      : http<MentorshipRequest>(`/mentorships/${id}/`, { method: 'PATCH', body: json({ status }) }),
}

export const sessionsApi = {
  list: () => (isMockMode ? fromMock(() => mock.sessions) : http<Session[]>('/sessions/')),
  rate: (id: string, rating: number) =>
    isMockMode
      ? fromMock(() => {
          const s = mock.sessions.find((x) => x.id === id)
          if (s) s.rating = rating
          return s
        })
      : http<Session>(`/sessions/${id}/rate/`, { method: 'POST', body: json({ rating }) }),
}

export const chatApi = {
  conversations: () =>
    isMockMode ? fromMock(() => mock.conversations) : http<Conversation[]>('/conversations/'),
  send: (conversationId: string, text: string) =>
    isMockMode
      ? fromMock(() => {
          const convo = mock.conversations.find((c) => c.id === conversationId)!
          const message: ChatMessage = {
            id: uid('msg'),
            senderId: mock.CURRENT_USER_ID,
            text,
            sentAt: new Date().toISOString(),
          }
          convo.messages.push(message)
          return message
        })
      : http<ChatMessage>(`/conversations/${conversationId}/messages/`, {
          method: 'POST',
          body: json({ text }),
        }),
  markRead: (conversationId: string) =>
    isMockMode
      ? fromMock(() => {
          const convo = mock.conversations.find((c) => c.id === conversationId)
          if (convo) convo.unread = 0
          return null
        })
      : http<null>(`/conversations/${conversationId}/read/`, { method: 'POST' }),
}

export const resourcesApi = {
  list: () => (isMockMode ? fromMock(() => mock.resources) : http<Resource[]>('/resources/')),
  upload: (payload: {
    title: string
    description: string
    type: ResourceType
    category: string
    url?: string
    file?: File
  }) => {
    if (isMockMode) {
      return fromMock(() => {
        const created: Resource = {
          id: uid('res'),
          title: payload.title,
          description: payload.description,
          type: payload.type,
          category: payload.category,
          authorId: mock.CURRENT_USER_ID,
          url: payload.url || '#',
          size: payload.file ? `${(payload.file.size / 1024 / 1024).toFixed(1)} MB` : undefined,
          downloads: 0,
          uploadedAt: new Date().toISOString().slice(0, 10),
        }
        mock.resources.unshift(created)
        return created
      })
    }
    const form = new FormData()
    Object.entries(payload).forEach(([key, value]) => {
      if (value) form.append(key, value)
    })
    return http<Resource>('/resources/', { method: 'POST', body: form })
  },
}

export const quizzesApi = {
  list: () => (isMockMode ? fromMock(() => mock.quizzes) : http<Quiz[]>('/quizzes/')),
  attempts: () =>
    isMockMode ? fromMock(() => mock.quizAttempts) : http<QuizAttempt[]>('/quizzes/attempts/'),
  submit: (quizId: string, answers: number[]) =>
    isMockMode
      ? fromMock(() => {
          const quiz = mock.quizzes.find((q) => q.id === quizId)!
          const score = quiz.questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0)
          const attempt: QuizAttempt = {
            id: uid('a'),
            quizId,
            score,
            total: quiz.questions.length,
            takenAt: new Date().toISOString().slice(0, 10),
          }
          mock.quizAttempts.push(attempt)
          return attempt
        })
      : http<QuizAttempt>(`/quizzes/${quizId}/attempts/`, { method: 'POST', body: json({ answers }) }),
}

export const notificationsApi = {
  list: () =>
    isMockMode ? fromMock(() => mock.notifications) : http<AppNotification[]>('/notifications/'),
  markRead: (id: string) =>
    isMockMode
      ? fromMock(() => {
          const n = mock.notifications.find((x) => x.id === id)
          if (n) n.read = true
          return null
        })
      : http<null>(`/notifications/${id}/read/`, { method: 'POST' }),
  markAllRead: () =>
    isMockMode
      ? fromMock(() => {
          mock.notifications.forEach((n) => {
            n.read = true
          })
          return null
        })
      : http<null>('/notifications/read-all/', { method: 'POST' }),
}

export const adminApi = {
  stats: () => (isMockMode ? fromMock(() => mock.adminStats) : http<AdminStats>('/admin/stats/')),
  resolveReport: (id: string) =>
    isMockMode
      ? fromMock(() => {
          const r = mock.adminStats.reports.find((x) => x.id === id)
          if (r) r.status = 'resolved'
          return null
        })
      : http<null>(`/admin/reports/${id}/`, { method: 'PATCH', body: json({ status: 'resolved' }) }),
}
