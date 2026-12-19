
'use client'

import {
  ArrowLeft,
  MessageSquare,
  Search,
  SendHorizontal,
} from 'lucide-react'
import { useState } from 'react'
import { mutate } from 'swr'

import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from '@/components/ui/input-group'
import { Marker, MarkerContent } from '@/components/ui/marker'
import { Message, MessageContent, MessageFooter } from '@/components/ui/message'

import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller'

import {
  keys,
  useConversations,
  useCurrentUser,
  usePeople,
} from '@/hooks/use-data'

import { formatDate, formatTime, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { chatApi } from '@/services/api'
import type { ChatMessage, Conversation } from '@/types'

const dayKey = (iso: string) => new Date(iso).toDateString()

export function ChatView() {
  const { data: conversations } = useConversations()
  const { data: me } = useCurrentUser()
  const person = usePeople()

  const [activeId, setActiveId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')

  const list = (conversations ?? [])
    .filter((c) =>
      person(c.participantId)
        .name.toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      (b.messages.at(-1)?.sentAt ?? '').localeCompare(
        a.messages.at(-1)?.sentAt ?? '',
      ),
    )

  const active = conversations?.find(
    (c) => c.id === (activeId ?? list[0]?.id),
  )

  const partner = active ? person(active.participantId) : null

  async function open(convo: Conversation) {
    setActiveId(convo.id)
    setMobileOpen(true)

    if (convo.unread > 0) {
      await chatApi.markRead(convo.id)
      mutate(keys.conversations)
    }
  }

  async function send() {
    const text = draft.trim()

    if (!text || !active || !me) return

    setDraft('')

    const optimistic: ChatMessage = {
      id: `tmp-${Date.now()}`,
      senderId: me.id,
      text,
      sentAt: new Date().toISOString(),
    }

    try {
      await mutate(
        keys.conversations,
        async (current: Conversation[] | undefined) => {
          await chatApi.send(active.id, text)

          return (current ?? []).map((c) =>
            c.id === active.id
              ? {
                  ...c,
                  messages: [...c.messages, optimistic],
                }
              : c,
          )
        },
        {
          optimisticData: (current: Conversation[] | undefined) =>
            (current ?? []).map((c) =>
              c.id === active.id
                ? {
                    ...c,
                    messages: [...c.messages, optimistic],
                  }
                : c,
            ),
          rollbackOnError: true,
          revalidate: true,
        },
      )
    } catch (error) {
      console.error('Message sending failed:', error)
      setDraft(text)
    }
  }

  return (
    <Card className="flex h-[calc(100svh-8rem)] min-h-[32rem] flex-row gap-0 overflow-hidden py-0 md:h-[calc(100svh-10rem)]">
      <aside
        aria-label="Conversations"
        className={cn(
          'flex w-full flex-col border-r md:w-80 md:shrink-0',
          mobileOpen && 'hidden md:flex',
        )}
      >
        <div className="flex flex-col gap-3 border-b p-4">
          <h1 className="text-lg font-semibold">Messages</h1>

          <InputGroup>
            <InputGroupInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
            />

            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
          </InputGroup>
        </div>

        <ul className="flex-1 overflow-y-auto p-2">
          {list.map((c) => {
            const p = person(c.participantId)
            const last = c.messages.at(-1)
            const isActive = c.id === active?.id

            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => open(c)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted',
                    isActive && 'bg-secondary hover:bg-secondary',
                  )}
                >
                  <UserAvatar
                    name={p.name}
                    src={p.avatar}
                    online={p.online}
                  />

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {p.name}
                      </span>

                      {last && (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {timeAgo(last.sentAt)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'truncate text-xs',
                          c.unread
                            ? 'font-medium text-foreground'
                            : 'text-muted-foreground',
                        )}
                      >
                        {last?.senderId === me?.id ? 'You: ' : ''}
                        {last?.text}
                      </span>

                      {c.unread > 0 && (
                        <Badge className="h-5 min-w-5 shrink-0 rounded-full px-1.5">
                          {c.unread}
                          <span className="sr-only"> unread</span>
                        </Badge>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      <section
        aria-label="Chat window"
        className={cn(
          'min-w-0 flex-1 flex-col',
          mobileOpen ? 'flex' : 'hidden md:flex',
        )}
      >
        {active && partner ? (
          <>
            <header className="flex items-center gap-3 border-b p-4">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileOpen(false)}
                aria-label="Back to conversations"
              >
                <ArrowLeft />
              </Button>

              <UserAvatar
                name={partner.name}
                src={partner.avatar}
                online={partner.online}
              />

              <div className="flex min-w-0 flex-col">
                <span className="truncate font-medium">
                  {partner.name}
                </span>

                <span className="text-xs text-muted-foreground">
                  {partner.online ? 'Online now' : 'Offline'}
                </span>
              </div>
            </header>

            <MessageScroller
              key={active.id}
              className="flex-1 bg-muted/30"
            >
              <MessageScrollerViewport>
                <MessageScrollerContent className="gap-3 p-4">
                  {active.messages.map((m, i) => {
                    const mine = m.senderId === me?.id

                    const newDay =
                      i === 0 ||
                      dayKey(active.messages[i - 1].sentAt) !==
                        dayKey(m.sentAt)

                    return (
                      <MessageScrollerItem
                        key={m.id}
                        scrollAnchor={i === active.messages.length - 1}
                      >
                        {newDay && (
                          <Marker
                            variant="separator"
                            className="mb-3 justify-center text-xs"
                          >
                            <MarkerContent>
                              {formatDate(m.sentAt, {
                                weekday: 'short',
                              })}
                            </MarkerContent>
                          </Marker>
                        )}

                        <Message align={mine ? 'end' : 'start'}>
                          <MessageContent>
                            <Bubble
                              variant={mine ? 'default' : 'outline'}
                            >
                              <BubbleContent>{m.text}</BubbleContent>
                            </Bubble>

                            <MessageFooter>
                              <time dateTime={m.sentAt}>
                                {formatTime(m.sentAt)}
                              </time>
                            </MessageFooter>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    )
                  })}
                </MessageScrollerContent>
              </MessageScrollerViewport>

              <MessageScrollerButton />
            </MessageScroller>

            <form
              className="border-t p-3"
              onSubmit={(e) => {
                e.preventDefault()
                void send()
              }}
            >
              <InputGroup>
                <InputGroupTextarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      if (
                        e.nativeEvent.isComposing ||
                        e.keyCode === 229
                      ) {
                        return
                      }

                      e.preventDefault()
                      void send()
                    }
                  }}
                  rows={1}
                  placeholder={`Message ${partner.name.split(' ')[0]}…`}
                  aria-label="Message"
                  className="max-h-32 min-h-10"
                />

                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="submit"
                    size="icon-sm"
                    variant="default"
                    disabled={!draft.trim()}
                    aria-label="Send message"
                  >
                    <SendHorizontal />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </form>
          </>
        ) : (
          <Empty className="flex-1">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquare />
              </EmptyMedia>

              <EmptyTitle>No conversation selected</EmptyTitle>

              <EmptyDescription>
                Pick a conversation to start chatting.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>
    </Card>
  )
}
