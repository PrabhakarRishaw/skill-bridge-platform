'use client'

import { Briefcase, Search, SearchX, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { CardGridSkeleton } from '@/components/shared/card-grid-skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { Rating } from '@/components/shared/rating'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { keys, useMentors, useMentorships } from '@/hooks/use-data'
import { mentorshipsApi } from '@/services/api'
import type { Mentor } from '@/types'

const availabilityVariant = {
  Available: 'default',
  Limited: 'secondary',
  Busy: 'outline',
} as const

const sortOptions = { rating: 'Top rated', experience: 'Most experienced', sessions: 'Most sessions' } as const
type SortKey = keyof typeof sortOptions

function RequestMentorshipDialog({ mentor, onClose }: { mentor: Mentor | null; onClose: () => void }) {
  const [errors, setErrors] = useState<{ topic?: string; slot?: string }>({})
  const [sending, setSending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!mentor) return
    const data = new FormData(event.currentTarget)
    const topic = String(data.get('topic') ?? '').trim()
    const slot = String(data.get('slot') ?? '')
    const next = { topic: topic.length < 3 ? 'Tell them what you want help with' : undefined, slot: slot ? undefined : 'Pick a time slot' }
    setErrors(next)
    if (next.topic || next.slot) return
    setSending(true)
    await mentorshipsApi.create({ mentorId: mentor.id, topic, slot, message: String(data.get('message') ?? '') })
    await mutate(keys.mentorships)
    setSending(false)
    toast.success(`Mentorship request sent to ${mentor.name}`)
    onClose()
  }

  return (
    <Dialog open={!!mentor} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Request mentorship</DialogTitle>
          <DialogDescription>
            {mentor ? `${mentor.name} usually replies within 24 hours.` : ''}
          </DialogDescription>
        </DialogHeader>
        {mentor && (
          <form id="request-mentorship" onSubmit={handleSubmit} noValidate>
            <FieldGroup>
              <Field data-invalid={errors.topic ? true : undefined}>
                <FieldLabel htmlFor="m-topic">Topic</FieldLabel>
                <Input
                  id="m-topic"
                  name="topic"
                  placeholder={`e.g. ${mentor.expertise[0]} interview prep`}
                  aria-invalid={errors.topic ? true : undefined}
                />
                {errors.topic && <FieldError>{errors.topic}</FieldError>}
              </Field>
              <FieldSet data-invalid={errors.slot ? true : undefined}>
                <FieldLegend variant="label">Preferred slot</FieldLegend>
                <RadioGroup name="slot" className="grid gap-2 sm:grid-cols-2">
                  {mentor.slots.map((slot) => (
                    <Field key={slot} orientation="horizontal" className="rounded-lg border p-3">
                      <RadioGroupItem value={slot} id={`slot-${slot}`} />
                      <FieldLabel htmlFor={`slot-${slot}`} className="font-normal">
                        {slot}
                      </FieldLabel>
                    </Field>
                  ))}
                </RadioGroup>
                {errors.slot && <FieldError>{errors.slot}</FieldError>}
              </FieldSet>
              <Field>
                <FieldLabel htmlFor="m-message">Message (optional)</FieldLabel>
                <Textarea id="m-message" name="message" rows={3} placeholder="Share some context about your goals" />
              </Field>
            </FieldGroup>
          </form>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="request-mentorship" disabled={sending}>
            {sending ? <Spinner data-icon="inline-start" /> : <Send data-icon="inline-start" />}
            Send request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function MentorsView() {
  const { data: mentors, isLoading } = useMentors()
  const { data: mentorships } = useMentorships()
  const [query, setQuery] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)
  const [sort, setSort] = useState<SortKey>('rating')
  const [selected, setSelected] = useState<Mentor | null>(null)

  const requested = new Set(
    (mentorships ?? []).filter((m) => m.direction === 'outgoing' && m.status === 'pending').map((m) => m.personId),
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (mentors ?? [])
      .filter(
        (m) =>
          (!q ||
            m.name.toLowerCase().includes(q) ||
            m.company.toLowerCase().includes(q) ||
            m.expertise.some((e) => e.toLowerCase().includes(q))) &&
          (!availableOnly || m.availability !== 'Busy'),
      )
      .sort((a, b) =>
        sort === 'rating' ? b.rating - a.rating : sort === 'experience' ? b.experienceYears - a.experienceYears : b.sessions - a.sessions,
      )
  }, [mentors, query, availableOnly, sort])

  return (
    <>
      <PageHeader title="Find mentors" description="Industry professionals and senior students who volunteer to guide you." />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <InputGroup className="md:max-w-sm">
          <InputGroupInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, company or expertise…"
            aria-label="Search mentors"
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)} items={sortOptions}>
          <SelectTrigger className="w-full md:w-48" aria-label="Sort mentors">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {(Object.keys(sortOptions) as SortKey[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {sortOptions[k]}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Button
          variant={availableOnly ? 'default' : 'outline'}
          aria-pressed={availableOnly}
          onClick={() => setAvailableOnly((v) => !v)}
        >
          Available now
        </Button>
      </div>

      {isLoading ? (
        <CardGridSkeleton />
      ) : filtered.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No mentors found</EmptyTitle>
            <EmptyDescription>Try another expertise or turn off the availability filter.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((mentor) => (
            <li key={mentor.id}>
              <Card className="h-full">
                <CardHeader className="flex flex-row items-start gap-3">
                  <UserAvatar name={mentor.name} src={mentor.avatar} size="lg" className="size-12" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <CardTitle className="text-base">{mentor.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Briefcase className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {mentor.title} · {mentor.company}
                      </span>
                    </CardDescription>
                  </div>
                  <Badge variant={availabilityVariant[mentor.availability]}>{mentor.availability}</Badge>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{mentor.bio}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {mentor.expertise.map((e) => (
                      <Badge key={e} variant="outline">
                        {e}
                      </Badge>
                    ))}
                  </div>
                  <dl className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-3 text-center">
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">Rating</dt>
                      <dd>
                        <Rating value={mentor.rating} />
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">Experience</dt>
                      <dd className="text-sm font-medium">{mentor.experienceYears} yrs</dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">Sessions</dt>
                      <dd className="text-sm font-medium">{mentor.sessions}</dd>
                    </div>
                  </dl>
                </CardContent>
                <CardFooter className="mt-auto">
                  <Button
                    className="w-full"
                    disabled={mentor.availability === 'Busy' || requested.has(mentor.id)}
                    onClick={() => setSelected(mentor)}
                  >
                    {requested.has(mentor.id) ? 'Request pending' : mentor.availability === 'Busy' ? 'Fully booked' : 'Request mentorship'}
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <RequestMentorshipDialog mentor={selected} onClose={() => setSelected(null)} />
    </>
  )
}
