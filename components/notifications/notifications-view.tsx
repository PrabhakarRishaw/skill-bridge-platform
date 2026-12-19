'use client'

import { ArrowLeftRight, BellOff, CalendarClock, CheckCheck, GraduationCap, MessageSquare, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { mutate } from 'swr'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { keys, useNotifications } from '@/hooks/use-data'
import { timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { notificationsApi } from '@/services/api'
import type { AppNotification, NotificationType } from '@/types'

const typeMeta: Record<NotificationType, { label: string; icon: LucideIcon }> = {
  mentorship: { label: 'Mentorship', icon: GraduationCap },
  exchange: { label: 'Exchanges', icon: ArrowLeftRight },
  message: { label: 'Messages', icon: MessageSquare },
  session: { label: 'Sessions', icon: CalendarClock },
}

type Filter = 'all' | 'unread' | NotificationType

export function NotificationsView() {
  const { data } = useNotifications()
  const [filter, setFilter] = useState<Filter>('all')
  const list = [...(data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const unread = list.filter((n) => !n.read).length
  const visible = list.filter((n) => (filter === 'all' ? true : filter === 'unread' ? !n.read : n.type === filter))

  async function markRead(n: AppNotification) {
    if (n.read) return
    mutate(keys.notifications, (cur: AppNotification[] | undefined) => cur?.map((x) => (x.id === n.id ? { ...x, read: true } : x)), {
      revalidate: false,
    })
    await notificationsApi.markRead(n.id)
  }

  async function markAll() {
    mutate(keys.notifications, (cur: AppNotification[] | undefined) => cur?.map((x) => ({ ...x, read: true })), { revalidate: false })
    await notificationsApi.markAllRead()
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        description={unread ? `You have ${unread} unread notification${unread > 1 ? 's' : ''}.` : "You're all caught up."}
        actions={
          <Button variant="outline" onClick={markAll} disabled={!unread}>
            <CheckCheck data-icon="inline-start" />
            Mark all as read
          </Button>
        }
      />

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <TabsList className="max-w-full overflow-x-auto">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">Unread ({unread})</TabsTrigger>
          {(Object.keys(typeMeta) as NotificationType[]).map((t) => (
            <TabsTrigger key={t} value={t}>
              {typeMeta[t].label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BellOff />
            </EmptyMedia>
            <EmptyTitle>No notifications</EmptyTitle>
            <EmptyDescription>Nothing to show for this filter.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Card className="gap-0 py-0">
          <ul className="divide-y">
            {visible.map((n) => {
              const Icon = typeMeta[n.type].icon
              return (
                <li key={n.id} className={cn('flex items-start gap-4 p-4 transition-colors', !n.read && 'bg-secondary/50')}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <Link href={n.href} onClick={() => markRead(n)} className="flex min-w-0 flex-1 flex-col gap-0.5 hover:underline-offset-4">
                    <span className="flex items-center gap-2">
                      <span className={cn('text-sm', !n.read ? 'font-semibold' : 'font-medium')}>{n.title}</span>
                      {!n.read && (
                        <span className="size-2 rounded-full bg-primary">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{n.description}</span>
                    <span className="text-xs text-muted-foreground">{timeAgo(n.createdAt)}</span>
                  </Link>
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markRead(n)}>
                      Mark read
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </>
  )
}
