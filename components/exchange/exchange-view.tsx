'use client'

import { ArrowLeftRight, Check, Inbox, Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { RequestExchangeDialog } from '@/components/exchange/request-exchange-dialog'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { keys, useCurrentUser, useExchanges, usePeople, useStudents } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import { exchangesApi } from '@/services/api'
import type { ExchangeRequest, RequestStatus, Student } from '@/types'

function ExchangeList({ items, empty }: { items: ExchangeRequest[]; empty: string }) {
  const person = usePeople()

  async function update(id: string, patch: { status?: RequestStatus; progress?: number }, message: string) {
    await exchangesApi.update(id, patch)
    await mutate(keys.exchanges)
    toast.success(message)
  }

  if (items.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Inbox />
          </EmptyMedia>
          <EmptyTitle>Nothing here yet</EmptyTitle>
          <EmptyDescription>{empty}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((ex) => {
        const p = person(ex.partnerId)
        return (
          <li key={ex.id}>
            <Card>
              <CardContent className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <UserAvatar name={p.name} src={p.avatar} online={p.online} />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{p.name}</span>
                      <StatusBadge status={ex.status} />
                      <span className="text-xs text-muted-foreground">
                        {ex.direction === 'incoming' ? 'Received' : 'Sent'} {formatDate(ex.createdAt, { year: undefined })}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <Badge>{ex.direction === 'outgoing' ? ex.offer : ex.want}</Badge>
                      <ArrowLeftRight className="size-4 text-muted-foreground" aria-label="in exchange for" />
                      <Badge variant="outline">{ex.direction === 'outgoing' ? ex.want : ex.offer}</Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{ex.message}</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2 md:w-56">
                  {ex.status === 'pending' && ex.direction === 'incoming' && (
                    <div className="flex gap-2">
                      <Button className="flex-1" onClick={() => update(ex.id, { status: 'accepted' }, `Exchange with ${p.name} accepted`)}>
                        <Check data-icon="inline-start" />
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => update(ex.id, { status: 'rejected' }, 'Request declined')}
                      >
                        <X data-icon="inline-start" />
                        Decline
                      </Button>
                    </div>
                  )}
                  {ex.status === 'pending' && ex.direction === 'outgoing' && (
                    <span className="text-sm text-muted-foreground">Waiting for {p.name.split(' ')[0]} to respond</span>
                  )}
                  {ex.status === 'accepted' && (
                    <>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{ex.progress}%</span>
                      </div>
                      <Progress value={ex.progress} aria-label="Exchange progress" />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            const next = Math.min(100, ex.progress + 20)
                            update(ex.id, next === 100 ? { progress: 100, status: 'completed' } : { progress: next }, next === 100 ? 'Exchange completed!' : 'Progress logged')
                          }}
                        >
                          Log session
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="flex-1"
                          onClick={() => update(ex.id, { status: 'completed', progress: 100 }, 'Exchange marked complete')}
                        >
                          Complete
                        </Button>
                      </div>
                    </>
                  )}
                  {ex.status === 'completed' && <span className="text-sm text-muted-foreground">Completed · great work!</span>}
                </div>
              </CardContent>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}

export function ExchangeView() {
  const { data: me } = useCurrentUser()
  const { data: students } = useStudents()
  const { data: exchanges } = useExchanges()
  const [partner, setPartner] = useState<Student | null>(null)

  const suggestions = (students ?? [])
    .filter((s) => s.id !== me?.id && s.status === 'active')
    .map((s) => {
      const theyTeach = s.skillsOffered.filter((x) => me?.skillsWanted.includes(x))
      const theyWant = s.skillsWanted.filter((x) => me?.skillsOffered.includes(x))
      return { student: s, theyTeach, theyWant, score: theyTeach.length * 2 + theyWant.length * 2 + s.rating }
    })
    .filter((x) => x.theyTeach.length + x.theyWant.length > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

  const list = exchanges ?? []
  const incoming = list.filter((e) => e.direction === 'incoming' && e.status === 'pending')
  const outgoing = list.filter((e) => e.direction === 'outgoing' && e.status === 'pending')
  const active = list.filter((e) => e.status === 'accepted')
  const history = list.filter((e) => e.status === 'completed' || e.status === 'rejected')

  return (
    <>
      <PageHeader title="Skill exchange" description="Trade an hour of what you know for an hour of what you want to learn." />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skills I can teach</CardTitle>
            <CardDescription>Shown to students who want to learn these</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {me?.skillsOffered.map((s) => <Badge key={s}>{s}</Badge>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Skills I want to learn</CardTitle>
            <CardDescription>Used to find partners and mentors for you</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {me?.skillsWanted.map((s) => (
              <Badge key={s} variant="outline">
                {s}
              </Badge>
            ))}
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="suggested" className="flex flex-col gap-4">
        <h2 id="suggested" className="flex items-center gap-2 text-lg font-semibold">
          <Sparkles className="size-5 text-primary" aria-hidden="true" />
          Suggested exchange partners
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {suggestions.map(({ student, theyTeach, theyWant }) => (
            <li key={student.id}>
              <Card className="h-full">
                <CardHeader className="flex flex-row items-center gap-3">
                  <UserAvatar name={student.name} src={student.avatar} online={student.online} />
                  <div className="flex min-w-0 flex-col">
                    <CardTitle className="truncate text-sm">{student.name}</CardTitle>
                    <CardDescription className="truncate text-xs">{student.college}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 text-sm">
                  {theyTeach.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs text-muted-foreground">Can teach you</span>
                      <div className="flex flex-wrap gap-1">
                        {theyTeach.map((s) => (
                          <Badge key={s} variant="secondary">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {theyWant.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs text-muted-foreground">Wants from you</span>
                      <div className="flex flex-wrap gap-1">
                        {theyWant.map((s) => (
                          <Badge key={s} variant="outline">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="mt-auto">
                  <Button className="w-full" onClick={() => setPartner(student)}>
                    <ArrowLeftRight data-icon="inline-start" />
                    Send request
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <Tabs defaultValue="incoming" className="gap-4">
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="incoming">Incoming ({incoming.length})</TabsTrigger>
          <TabsTrigger value="sent">Sent ({outgoing.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
          <TabsTrigger value="history">History ({history.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="incoming">
          <ExchangeList items={incoming} empty="New exchange requests from students will appear here." />
        </TabsContent>
        <TabsContent value="sent">
          <ExchangeList items={outgoing} empty="Requests you send are tracked here until they respond." />
        </TabsContent>
        <TabsContent value="active">
          <ExchangeList items={active} empty="Accept a request to start tracking progress." />
        </TabsContent>
        <TabsContent value="history">
          <ExchangeList items={history} empty="Completed and declined exchanges will show up here." />
        </TabsContent>
      </Tabs>

      <RequestExchangeDialog partner={partner} open={!!partner} onOpenChange={(open) => !open && setPartner(null)} />
    </>
  )
}
