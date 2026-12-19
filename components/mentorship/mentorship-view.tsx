'use client'

import { CalendarClock, Check, Clock, Inbox, Star, Video, X } from 'lucide-react'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { keys, useMentorships, usePeople, useSessions } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { mentorshipsApi, sessionsApi } from '@/services/api'
import type { MentorshipRequest, RequestStatus } from '@/types'

function RequestList({ items, empty }: { items: MentorshipRequest[]; empty: string }) {
  const person = usePeople()

  async function setStatus(id: string, status: RequestStatus, message: string) {
    await mentorshipsApi.updateStatus(id, status)
    await mutate(keys.mentorships)
    toast.success(message)
  }

  if (items.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>No requests</EmptyTitle>
          <EmptyDescription>{empty}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map((r) => {
        const p = person(r.personId)
        return (
          <li key={r.id}>
            <Card className="h-full">
              <CardHeader className="flex flex-row items-start gap-3">
                <UserAvatar name={p.name} src={p.avatar} online={p.online} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <CardTitle className="text-sm">{p.name}</CardTitle>
                  <CardDescription className="truncate text-xs">{p.subtitle}</CardDescription>
                </div>
                <StatusBadge status={r.status} />
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{r.topic}</span>
                  <p className="text-sm leading-relaxed text-muted-foreground">{r.message}</p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {r.direction === 'incoming' ? 'Received' : 'Sent'} {formatDate(r.createdAt, { year: undefined })} ·{' '}
                    {r.personType === 'mentor' ? 'Mentor' : 'Student'}
                  </span>
                  {r.status === 'pending' && r.direction === 'incoming' && (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setStatus(r.id, 'accepted', `You're now mentoring ${p.name.split(' ')[0]}`)}>
                        <Check data-icon="inline-start" />
                        Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setStatus(r.id, 'rejected', 'Request declined')}>
                        <X data-icon="inline-start" />
                        Decline
                      </Button>
                    </div>
                  )}
                  {r.status === 'pending' && r.direction === 'outgoing' && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(r.id, 'rejected', 'Request withdrawn')}>
                      Withdraw
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}

function StarRating({ value, onRate, label }: { value?: number; onRate: (n: number) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onRate(n)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          aria-pressed={value === n}
          className="rounded p-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Star
            className={cn('size-4', value && n <= value ? 'fill-primary text-primary' : 'text-muted-foreground/40')}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  )
}

export function MentorshipView() {
  const { data: requests } = useMentorships()
  const { data: sessions } = useSessions()
  const person = usePeople()
  const list = requests ?? []

  const upcoming = (sessions ?? []).filter((s) => s.status === 'upcoming')
  const history = (sessions ?? []).filter((s) => s.status === 'completed')

  async function rate(id: string, rating: number) {
    await sessionsApi.rate(id, rating)
    await mutate(keys.sessions)
    toast.success('Thanks for the feedback!')
  }

  const groups = {
    incoming: list.filter((r) => r.direction === 'incoming' && r.status === 'pending'),
    sent: list.filter((r) => r.direction === 'outgoing' && r.status === 'pending'),
    accepted: list.filter((r) => r.status === 'accepted'),
    rejected: list.filter((r) => r.status === 'rejected'),
  }

  return (
    <>
      <PageHeader title="Mentorship" description="Manage requests, upcoming sessions and your session history." />

      <Tabs defaultValue="incoming" className="gap-4">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="incoming">Incoming ({groups.incoming.length})</TabsTrigger>
          <TabsTrigger value="sent">Sent ({groups.sent.length})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({groups.accepted.length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({groups.rejected.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="incoming">
          <RequestList items={groups.incoming} empty="Juniors who want your guidance will show up here." />
        </TabsContent>
        <TabsContent value="sent">
          <RequestList items={groups.sent} empty="Request a mentor from the Mentors page." />
        </TabsContent>
        <TabsContent value="accepted">
          <RequestList items={groups.accepted} empty="Accepted mentorships will appear here." />
        </TabsContent>
        <TabsContent value="rejected">
          <RequestList items={groups.rejected} empty="No declined requests." />
        </TabsContent>
      </Tabs>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="size-5 text-primary" aria-hidden="true" />
              Upcoming sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {upcoming.map((s) => {
                const p = person(s.personId)
                return (
                  <li key={s.id} className="flex flex-col gap-3 rounded-lg border p-3">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={p.name} src={p.avatar} size="sm" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-sm font-medium">{s.title}</span>
                        <span className="truncate text-xs text-muted-foreground">with {p.name}</span>
                      </div>
                      <Badge variant="secondary">{s.type}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {formatDate(s.date, { weekday: 'short', year: undefined })} · {s.time} · {s.durationMinutes} min
                      </span>
                      <Button size="sm" variant="outline" onClick={() => toast.info('Meeting link copied to clipboard')}>
                        <Video data-icon="inline-start" />
                        Join
                      </Button>
                    </div>
                  </li>
                )
              })}
              {upcoming.length === 0 && <li className="text-sm text-muted-foreground">No sessions scheduled.</li>}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Session history</CardTitle>
            <CardDescription>Rate past sessions to help others find great mentors</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Session</TableHead>
                  <TableHead className="hidden sm:table-cell">Date</TableHead>
                  <TableHead className="hidden md:table-cell">Type</TableHead>
                  <TableHead className="text-right">Your rating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((s) => {
                  const p = person(s.personId)
                  return (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{s.title}</span>
                          <span className="text-xs text-muted-foreground">{p.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(s.date, { year: undefined })}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline">{s.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <StarRating value={s.rating} onRate={(n) => rate(s.id, n)} label={`Rate ${s.title}`} />
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
