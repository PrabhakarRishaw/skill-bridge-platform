'use client'

import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarClock,
  Clock,
  GraduationCap,
  Hourglass,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { SkillProgressCard, WeeklyProgressChart } from '@/components/dashboard/progress-charts'
import { Rating } from '@/components/shared/rating'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser, useDashboard, usePeople, useSessions, useSkills } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import type { NotificationType } from '@/types'

const activityIcons: Record<NotificationType, LucideIcon> = {
  mentorship: GraduationCap,
  exchange: ArrowLeftRight,
  message: MessageSquare,
  session: CalendarClock,
}

function StatCard({ label, value, hint, icon: Icon }: { label: string; value: string | number; hint: string; icon: LucideIcon }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-heading text-3xl font-bold">{value}</CardTitle>
        <CardAction>
          <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}

export function DashboardView() {
  const { data: me } = useCurrentUser()
  const { data: stats, isLoading } = useDashboard()
  const { data: skills } = useSkills()
  const { data: sessions } = useSessions()
  const person = usePeople()

  const recommended = (skills ?? [])
    .filter((s) => me?.skillsWanted.some((w) => s.title.toLowerCase().includes(w.toLowerCase()) || s.tags.some((t) => t.toLowerCase() === w.toLowerCase())) && s.teacherId !== me?.id)
    .concat((skills ?? []).filter((s) => s.teacherId !== me?.id))
    .filter((s, i, arr) => arr.findIndex((x) => x.id === s.id) === i)
    .slice(0, 3)
  const upcoming = (sessions ?? []).filter((s) => s.status === 'upcoming').slice(0, 4)

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{formatDate(new Date().toISOString(), { weekday: 'long' })}</p>
          <h1 className="text-2xl font-bold text-balance md:text-3xl">
            Welcome back, {me ? me.name.split(' ')[0] : '…'}
          </h1>
          <p className="text-muted-foreground">You have {stats?.pendingRequests ?? 0} requests waiting for a response.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/exchange" />}>
            <ArrowLeftRight data-icon="inline-start" />
            Find a partner
          </Button>
          <Button nativeButton={false} render={<Link href="/mentors" />}>
            <GraduationCap data-icon="inline-start" />
            Book a mentor
          </Button>
        </div>
      </div>

      {isLoading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total skills" value={stats.totalSkills} hint="Offered + learning" icon={BookOpen} />
          <StatCard label="Active mentorships" value={stats.activeMentorships} hint="Across mentors and peers" icon={GraduationCap} />
          <StatCard label="Pending requests" value={stats.pendingRequests} hint="Exchange & mentorship" icon={Bell} />
          <StatCard label="Hours learned" value={stats.hoursLearned} hint="This semester" icon={Hourglass} />
        </div>
      )}

      {stats && (
        <div className="grid gap-4 lg:grid-cols-3">
          <WeeklyProgressChart data={stats.weeklyProgress} />
          <SkillProgressCard data={stats.skillProgress} />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming sessions</CardTitle>
            <CardAction>
              <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/mentorship" />}>
                View all
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {upcoming.map((s) => {
                const p = person(s.personId)
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <UserAvatar name={p.name} src={p.avatar} size="sm" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-medium">{s.title}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" aria-hidden="true" />
                        {formatDate(s.date, { year: undefined })} · {s.time}
                      </span>
                    </div>
                    <Badge variant="secondary">{s.type}</Badge>
                  </li>
                )
              })}
              {upcoming.length === 0 && <li className="text-sm text-muted-foreground">No upcoming sessions.</li>}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4">
              {stats?.activities.map((a) => {
                const Icon = activityIcons[a.type]
                return (
                  <li key={a.id} className="flex gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-sm leading-relaxed">{a.text}</span>
                      <span className="text-xs text-muted-foreground">{a.time}</span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended for you</CardTitle>
            <CardDescription>Based on skills you want to learn</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {recommended.map((skill) => {
                const t = person(skill.teacherId)
                return (
                  <li key={skill.id}>
                    <Link
                      href={`/explore?skill=${skill.id}`}
                      className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-sm font-medium">{skill.title}</span>
                        <span className="flex items-center gap-2 text-xs text-muted-foreground">
                          {t.name} · <Rating value={skill.rating} />
                        </span>
                      </div>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
