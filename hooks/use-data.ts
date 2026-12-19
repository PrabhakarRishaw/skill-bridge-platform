'use client'

import useSWR from 'swr'
import {
  adminApi,
  chatApi,
  dashboardApi,
  exchangesApi,
  mentorsApi,
  mentorshipsApi,
  notificationsApi,
  quizzesApi,
  resourcesApi,
  sessionsApi,
  skillsApi,
  studentsApi,
} from '@/services/api'

export const keys = {
  me: 'students/me',
  students: 'students',
  dashboard: 'dashboard',
  skills: 'skills',
  exchanges: 'exchanges',
  mentors: 'mentors',
  mentorships: 'mentorships',
  sessions: 'sessions',
  conversations: 'conversations',
  resources: 'resources',
  quizzes: 'quizzes',
  quizAttempts: 'quizzes/attempts',
  notifications: 'notifications',
  admin: 'admin/stats',
} as const

export const useCurrentUser = () => useSWR(keys.me, studentsApi.me)
export const useStudents = () => useSWR(keys.students, studentsApi.list)
export const useDashboard = () => useSWR(keys.dashboard, dashboardApi.stats)
export const useSkills = () => useSWR(keys.skills, skillsApi.list)
export const useExchanges = () => useSWR(keys.exchanges, exchangesApi.list)
export const useMentors = () => useSWR(keys.mentors, mentorsApi.list)
export const useMentorships = () => useSWR(keys.mentorships, mentorshipsApi.list)
export const useSessions = () => useSWR(keys.sessions, sessionsApi.list)
export const useConversations = () => useSWR(keys.conversations, chatApi.conversations)
export const useResources = () => useSWR(keys.resources, resourcesApi.list)
export const useQuizzes = () => useSWR(keys.quizzes, quizzesApi.list)
export const useQuizAttempts = () => useSWR(keys.quizAttempts, quizzesApi.attempts)
export const useNotifications = () => useSWR(keys.notifications, notificationsApi.list)
export const useAdminStats = () => useSWR(keys.admin, adminApi.stats)

/** Resolves any student or mentor id to display info. */
export function usePeople() {
  const { data: students } = useStudents()
  const { data: mentors } = useMentors()
  return (id: string) => {
    const student = students?.find((s) => s.id === id)
    if (student)
      return { id, name: student.name, avatar: student.avatar, subtitle: student.college, online: student.online }
    const mentor = mentors?.find((m) => m.id === id)
    if (mentor)
      return { id, name: mentor.name, avatar: mentor.avatar, subtitle: `${mentor.title} · ${mentor.company}`, online: mentor.availability !== 'Busy' }
    return { id, name: 'Unknown user', avatar: undefined, subtitle: '', online: false }
  }
}
