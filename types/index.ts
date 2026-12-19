export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type RequestStatus = 'pending' | 'accepted' | 'rejected' | 'completed'
export type Direction = 'incoming' | 'outgoing'

export interface SocialLinks {
  github?: string
  linkedin?: string
  portfolio?: string
  twitter?: string
}

export interface TechnicalSkill {
  name: string
  level: number
}

export interface Student {
  id: string
  name: string
  email: string
  avatar?: string
  college: string
  department: string
  year: string
  bio: string
  location: string
  technicalSkills: TechnicalSkill[]
  skillsOffered: string[]
  skillsWanted: string[]
  rating: number
  sessionsCompleted: number
  socials: SocialLinks
  online: boolean
  role: 'student' | 'admin'
  status: 'active' | 'suspended'
  joinedAt: string
}

export interface Skill {
  id: string
  title: string
  category: string
  difficulty: Difficulty
  description: string
  teacherId: string
  rating: number
  learners: number
  duration: string
  tags: string[]
}

export interface Mentor {
  id: string
  name: string
  avatar?: string
  title: string
  company: string
  expertise: string[]
  experienceYears: number
  rating: number
  reviews: number
  availability: 'Available' | 'Limited' | 'Busy'
  slots: string[]
  bio: string
  sessions: number
}

export interface ExchangeRequest {
  id: string
  partnerId: string
  offer: string
  want: string
  status: RequestStatus
  direction: Direction
  createdAt: string
  message: string
  progress: number
}

export interface MentorshipRequest {
  id: string
  personId: string
  personType: 'mentor' | 'student'
  topic: string
  status: RequestStatus
  direction: Direction
  createdAt: string
  message: string
}

export interface Session {
  id: string
  title: string
  personId: string
  date: string
  time: string
  durationMinutes: number
  type: 'Mentorship' | 'Exchange'
  status: 'upcoming' | 'completed'
  rating?: number
}

export interface ChatMessage {
  id: string
  senderId: string
  text: string
  sentAt: string
}

export interface Conversation {
  id: string
  participantId: string
  unread: number
  messages: ChatMessage[]
}

export type ResourceType = 'pdf' | 'video' | 'link'

export interface Resource {
  id: string
  title: string
  description: string
  type: ResourceType
  category: string
  authorId: string
  url: string
  size?: string
  downloads: number
  uploadedAt: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answer: number
}

export interface Quiz {
  id: string
  title: string
  category: string
  difficulty: Difficulty
  durationMinutes: number
  questions: QuizQuestion[]
}

export interface QuizAttempt {
  id: string
  quizId: string
  score: number
  total: number
  takenAt: string
}

export type NotificationType = 'mentorship' | 'exchange' | 'message' | 'session'

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  description: string
  createdAt: string
  read: boolean
  href: string
}

export interface Activity {
  id: string
  text: string
  time: string
  type: NotificationType
}

export interface DashboardStats {
  totalSkills: number
  activeMentorships: number
  pendingRequests: number
  hoursLearned: number
  weeklyProgress: { week: string; learning: number; teaching: number }[]
  skillProgress: { skill: string; progress: number }[]
  activities: Activity[]
}

export interface AdminStats {
  totalStudents: number
  activeUsers: number
  totalSkills: number
  totalMentorships: number
  userGrowth: { month: string; students: number; active: number }[]
  skillsByCategory: { category: string; count: number }[]
  mentorshipStatus: { status: string; value: number }[]
  reports: {
    id: string
    title: string
    reporterId: string
    reason: string
    status: 'open' | 'resolved'
    createdAt: string
  }[]
}

export interface AuthResponse {
  access: string
  refresh: string
  user: Pick<Student, 'id' | 'name' | 'email' | 'role'>
}
