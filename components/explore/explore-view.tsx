'use client'

import { ArrowLeftRight, Clock, Search, SearchX, Users } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import { RequestExchangeDialog } from '@/components/exchange/request-exchange-dialog'
import { CardGridSkeleton } from '@/components/shared/card-grid-skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { Rating } from '@/components/shared/rating'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useCurrentUser, useSkills, useStudents } from '@/hooks/use-data'
import { SKILL_CATEGORIES } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import type { Skill, Student } from '@/types'

const ALL = 'All'
const difficulties = [ALL, 'Beginner', 'Intermediate', 'Advanced']

export function ExploreView() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const { data: skills, isLoading } = useSkills()
  const { data: students } = useStudents()
  const { data: me } = useCurrentUser()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const [difficulty, setDifficulty] = useState(ALL)
  const [requestFor, setRequestFor] = useState<{ partner: Student; want: string } | null>(null)

  const selectedId = params.get('skill')
  const selected = skills?.find((s) => s.id === selectedId) ?? null
  const teacherOf = (skill: Skill) => students?.find((s) => s.id === skill.teacherId)

  const setSelected = (id: string | null) =>
    router.replace(id ? `${pathname}?skill=${id}` : pathname, { scroll: false })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (skills ?? []).filter((skill) => {
      const teacher = students?.find((s) => s.id === skill.teacherId)
      const matchesQuery =
        !q ||
        skill.title.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q) ||
        skill.tags.some((t) => t.toLowerCase().includes(q)) ||
        teacher?.name.toLowerCase().includes(q)
      return (
        matchesQuery &&
        (category === ALL || skill.category === category) &&
        (difficulty === ALL || skill.difficulty === difficulty)
      )
    })
  }, [skills, students, query, category, difficulty])

  const selectedTeacher = selected ? teacherOf(selected) : undefined

  return (
    <>
      <PageHeader title="Explore skills" description="Find a classmate who can teach exactly what you need." />

      <div className="flex flex-col gap-3 md:flex-row">
        <InputGroup className="md:max-w-sm">
          <InputGroupInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills, tags or students…"
            aria-label="Search skills"
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <Select value={difficulty} onValueChange={(v) => setDifficulty(v as string)}>
          <SelectTrigger className="w-full md:w-44" aria-label="Difficulty">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {difficulties.map((d) => (
                <SelectItem key={d} value={d}>
                  {d === ALL ? 'All levels' : d}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div role="group" aria-label="Category" className="-mt-2 flex gap-2 overflow-x-auto pb-1">
        {[ALL, ...SKILL_CATEGORIES].map((c) => (
          <Button
            key={c}
            size="sm"
            variant={category === c ? 'default' : 'outline'}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className="shrink-0 rounded-full"
          >
            {c}
          </Button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'skill' : 'skills'} found
      </p>

      {isLoading ? (
        <CardGridSkeleton />
      ) : filtered.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No skills match your filters</EmptyTitle>
            <EmptyDescription>Try a different keyword or clear the category filter.</EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            onClick={() => {
              setQuery('')
              setCategory(ALL)
              setDifficulty(ALL)
            }}
          >
            Clear filters
          </Button>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((skill) => {
            const teacher = teacherOf(skill)
            return (
              <li key={skill.id}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{skill.category}</Badge>
                      <Badge variant="outline">{skill.difficulty}</Badge>
                    </div>
                    <CardTitle className="text-base">{skill.title}</CardTitle>
                    <CardDescription className="line-clamp-2 leading-relaxed">{skill.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    {teacher && (
                      <div className="flex items-center gap-2">
                        <UserAvatar name={teacher.name} src={teacher.avatar} online={teacher.online} size="sm" />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-medium">{teacher.name}</span>
                          <span className="truncate text-xs text-muted-foreground">{teacher.college}</span>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <Rating value={skill.rating} />
                      <span className="flex items-center gap-1">
                        <Users className="size-3.5" aria-hidden="true" />
                        {skill.learners}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {skill.duration}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="mt-auto gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setSelected(skill.id)}>
                      View details
                    </Button>
                    <Button
                      className="flex-1"
                      disabled={!teacher || teacher.id === me?.id}
                      onClick={() => teacher && setRequestFor({ partner: teacher, want: skill.title })}
                    >
                      <ArrowLeftRight data-icon="inline-start" />
                      {teacher?.id === me?.id ? 'Your skill' : 'Request'}
                    </Button>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{selected.category}</Badge>
                  <Badge variant="outline">{selected.difficulty}</Badge>
                </div>
                <DialogTitle className="text-xl">{selected.title}</DialogTitle>
                <DialogDescription className="leading-relaxed">{selected.description}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-3 gap-3 rounded-lg bg-muted p-3 text-center text-sm">
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-muted-foreground">Rating</dt>
                  <dd className="font-semibold">{selected.rating.toFixed(1)}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-muted-foreground">Learners</dt>
                  <dd className="font-semibold">{selected.learners}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="text-xs text-muted-foreground">Duration</dt>
                  <dd className="font-semibold">{selected.duration}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-1.5">
                {selected.tags.map((t) => (
                  <Badge key={t} variant="outline">
                    #{t}
                  </Badge>
                ))}
              </div>
              {selectedTeacher && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-3">
                    <h3 className="text-sm font-semibold">About the teacher</h3>
                    <div className="flex items-center gap-3">
                      <UserAvatar name={selectedTeacher.name} src={selectedTeacher.avatar} online={selectedTeacher.online} size="lg" />
                      <div className="flex flex-col">
                        <span className="font-medium">{selectedTeacher.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {selectedTeacher.department} · {selectedTeacher.year} · {selectedTeacher.college}
                        </span>
                        <Rating value={selectedTeacher.rating} count={selectedTeacher.sessionsCompleted} />
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">{selectedTeacher.bio}</p>
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Wants to learn</span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTeacher.skillsWanted.map((w) => (
                          <Badge
                            key={w}
                            variant="outline"
                            className={cn(me?.skillsOffered.includes(w) && 'border-primary text-primary')}
                          >
                            {w}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
              <DialogFooter>
                <Button
                  disabled={!selectedTeacher || selectedTeacher.id === me?.id}
                  onClick={() => {
                    if (!selectedTeacher) return
                    setRequestFor({ partner: selectedTeacher, want: selected.title })
                    setSelected(null)
                  }}
                >
                  <ArrowLeftRight data-icon="inline-start" />
                  Request exchange
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <RequestExchangeDialog
        partner={requestFor?.partner ?? null}
        defaultWant={requestFor?.want}
        open={!!requestFor}
        onOpenChange={(open) => !open && setRequestFor(null)}
      />
    </>
  )
}
