'use client'

import {
  Building2,
  CalendarDays,
  Code2,
  Globe,
  Link,
  MapPin,
  MessageCircle,
  type LucideIcon,
} from 'lucide-react'

import { EditProfileDialog } from '@/components/profile/edit-profile-dialog'
import { Rating } from '@/components/shared/rating'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useCurrentUser } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import type { SocialLinks } from '@/types'

const socialMeta: Record<keyof SocialLinks, { label: string; icon: LucideIcon }> = {
  github: { label: 'GitHub', icon: Code2 },
  linkedin: { label: 'LinkedIn', icon: Link },
  portfolio: { label: 'Portfolio', icon: Globe },
  twitter: { label: 'Twitter', icon: MessageCircle },
}

export function ProfileView() {
  const { data: me } = useCurrentUser()

  if (!me) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }

  return (
    <>
      <Card className="overflow-hidden pt-0">
        <div aria-hidden="true" className="h-28 bg-primary md:h-36" />

        <CardContent className="-mt-12 flex flex-col gap-4 md:-mt-14 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            <UserAvatar
              name={me.name}
              src={me.avatar}
              className="size-24 ring-4 ring-card md:size-28"
            />

            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold">{me.name}</h1>

              <p className="text-muted-foreground">
                {me.department} · {me.year}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Building2 className="size-4" aria-hidden="true" />
                  {me.college}
                </span>

                <span className="flex items-center gap-1">
                  <MapPin className="size-4" aria-hidden="true" />
                  {me.location}
                </span>

                <span className="flex items-center gap-1">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  Joined {formatDate(me.joinedAt, { day: undefined })}
                </span>
              </div>
            </div>
          </div>

          <EditProfileDialog student={me} />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col gap-4">
              <p className="text-sm leading-relaxed text-pretty">
                {me.bio}
              </p>

              <Separator />

              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Rating</dt>
                  <dd>
                    <Rating value={me.rating} />
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="text-muted-foreground">Sessions</dt>
                  <dd className="font-medium">
                    {me.sessionsCompleted}
                  </dd>
                </div>

                <div className="col-span-2 flex flex-col gap-1">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="truncate font-medium">
                    {me.email}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Social links</CardTitle>
            </CardHeader>

            <CardContent>
              <ul className="flex flex-col gap-2">
                {(Object.keys(socialMeta) as (keyof SocialLinks)[]).map((key) => {
                  const url = me.socials[key]

                  if (!url) return null

                  const { label, icon: Icon } = socialMeta[key]

                  return (
                    <li key={key}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-lg p-2 text-sm transition-colors hover:bg-muted"
                      >
                        <Icon
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />

                        <span className="font-medium">
                          {label}
                        </span>

                        <span className="ml-auto truncate text-muted-foreground">
                          {url.replace(/^https?:\/\//, '')}
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Technical skills</CardTitle>
              <CardDescription>
                Self-assessed proficiency, validated by quiz scores
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              {me.technicalSkills.map((skill) => (
                <div key={skill.name} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      {skill.name}
                    </span>

                    <span className="text-muted-foreground">
                      {skill.level}%
                    </span>
                  </div>

                  <Progress
                    value={skill.level}
                    aria-label={`${skill.name} proficiency`}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Skills offered</CardTitle>
                <CardDescription>
                  What I can teach
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-wrap gap-2">
                {me.skillsOffered.map((s) => (
                  <Badge key={s}>
                    {s}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Skills wanted</CardTitle>
                <CardDescription>
                  What I want to learn
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-wrap gap-2">
                {me.skillsWanted.map((s) => (
                  <Badge key={s} variant="outline">
                    {s}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}