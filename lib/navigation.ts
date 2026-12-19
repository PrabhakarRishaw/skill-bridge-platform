import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  ShieldCheck,
  User,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
}

export const mainNav: NavItem[] = [
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Explore Skills', href: '/explore', icon: Compass },
  { title: 'Skill Exchange', href: '/exchange', icon: ArrowLeftRight },
  { title: 'Mentors', href: '/mentors', icon: GraduationCap },
  { title: 'Mentorship', href: '/mentorship', icon: UsersRound },
  { title: 'Messages', href: '/chat', icon: MessageSquare },
]

export const learnNav: NavItem[] = [
  { title: 'Resources', href: '/resources', icon: BookOpen },
  { title: 'Quizzes', href: '/quiz', icon: ListChecks },
  { title: 'Notifications', href: '/notifications', icon: Bell },
  { title: 'My Profile', href: '/profile', icon: User },
]

export const adminNav: NavItem[] = [{ title: 'Admin Panel', href: '/admin', icon: ShieldCheck }]
