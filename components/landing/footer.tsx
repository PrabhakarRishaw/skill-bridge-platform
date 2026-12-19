import Link from 'next/link'
import { Logo } from '@/components/logo'

const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore Skills', href: '/explore' },
      { label: 'Find Mentors', href: '/mentors' },
      { label: 'Skill Exchange', href: '/exchange' },
      { label: 'Resources', href: '/resources' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', href: '/login' },
      { label: 'Register', href: '/register' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Forgot password', href: '/forgot-password' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'Quizzes', href: '/quiz' },
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Student stories', href: '/#testimonials' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.5fr_repeat(3,1fr)] md:px-6">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            The student skill exchange platform. Teach what you know, learn what you need.
          </p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title} className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold">{col.title}</h3>
            <ul className="flex flex-col gap-2">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground md:px-6">
          © 2026 SkillBridge. A B.Tech Computer Science major project.
        </p>
      </div>
    </footer>
  )
}
