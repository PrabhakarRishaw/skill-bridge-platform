'use client'

import { Activity, BookOpen, Check, GraduationCap, MoreHorizontal, Search, ShieldAlert, Trash2, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { MentorshipStatusChart, SkillsByCategoryChart, UserGrowthChart } from '@/components/admin/admin-charts'
import { PageHeader } from '@/components/shared/page-header'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { keys, useAdminStats, useCurrentUser, usePeople, useSkills, useStudents } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import { adminApi, skillsApi, studentsApi } from '@/services/api'

type PendingDelete = { kind: 'user' | 'skill'; id: string; label: string } | null

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="font-heading text-3xl font-bold">{value.toLocaleString('en-IN')}</CardTitle>
        <CardAction>
          <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        </CardAction>
      </CardHeader>
    </Card>
  )
}

export function AdminView() {
  const { data: me } = useCurrentUser()
  const { data: stats } = useAdminStats()
  const { data: students } = useStudents()
  const { data: skills } = useSkills()
  const person = usePeople()
  const [userQuery, setUserQuery] = useState('')
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null)

  if (me && me.role !== 'admin') {
    return (
      <Alert variant="destructive">
        <ShieldAlert />
        <AlertTitle>Admins only</AlertTitle>
        <AlertDescription>You don&apos;t have permission to view the admin dashboard.</AlertDescription>
      </Alert>
    )
  }

  const users = (students ?? []).filter((s) => {
    const q = userQuery.trim().toLowerCase()
    return !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q) || s.college.toLowerCase().includes(q)
  })

  async function toggleStatus(id: string, status: 'active' | 'suspended') {
    await studentsApi.setStatus(id, status)
    await mutate(keys.students)
    toast.success(status === 'suspended' ? 'User suspended' : 'User reactivated')
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    if (pendingDelete.kind === 'user') {
      await studentsApi.remove(pendingDelete.id)
      await mutate(keys.students)
    } else {
      await skillsApi.remove(pendingDelete.id)
      await mutate(keys.skills)
    }
    toast.success(`${pendingDelete.label} deleted`)
    setPendingDelete(null)
  }

  async function resolveReport(id: string) {
    await adminApi.resolveReport(id)
    await mutate(keys.admin)
    toast.success('Report resolved')
  }

  return (
    <>
      <PageHeader title="Admin dashboard" description="Platform health, users, content and moderation." />

      {!stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total students" value={stats.totalStudents} icon={Users} />
            <StatCard label="Active users (30d)" value={stats.activeUsers} icon={Activity} />
            <StatCard label="Skills listed" value={stats.totalSkills} icon={BookOpen} />
            <StatCard label="Mentorships" value={stats.totalMentorships} icon={GraduationCap} />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <UserGrowthChart data={stats.userGrowth} />
            <MentorshipStatusChart data={stats.mentorshipStatus} />
          </div>
        </>
      )}

      <Tabs defaultValue="users" className="gap-4">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="reports">
            Reports ({stats?.reports.filter((r) => r.status === 'open').length ?? 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>User management</CardTitle>
              <CardDescription>{students?.length ?? 0} registered students</CardDescription>
              <CardAction>
                <InputGroup className="w-48 sm:w-64">
                  <InputGroupInput value={userQuery} onChange={(e) => setUserQuery(e.target.value)} placeholder="Search users…" aria-label="Search users" />
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                </InputGroup>
              </CardAction>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead className="hidden md:table-cell">College</TableHead>
                    <TableHead className="hidden lg:table-cell">Joined</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <UserAvatar name={s.name} src={s.avatar} size="sm" />
                          <div className="flex min-w-0 flex-col">
                            <span className="flex items-center gap-2 font-medium">
                              {s.name}
                              {s.role === 'admin' && <Badge variant="secondary">Admin</Badge>}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">{s.email}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">{s.college}</TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDate(s.joinedAt)}</TableCell>
                      <TableCell>
                        <Badge variant={s.status === 'active' ? 'default' : 'destructive'}>
                          {s.status === 'active' ? 'Active' : 'Suspended'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.name}`} />}
                            disabled={s.id === me?.id}
                          >
                            <MoreHorizontal />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuGroup>
                              <DropdownMenuItem onClick={() => toggleStatus(s.id, s.status === 'active' ? 'suspended' : 'active')}>
                                {s.status === 'active' ? 'Suspend user' : 'Reactivate user'}
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setPendingDelete({ kind: 'user', id: s.id, label: s.name })}
                              >
                                <Trash2 />
                                Delete user
                              </DropdownMenuItem>
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-2">{stats && <SkillsByCategoryChart data={stats.skillsByCategory} />}</div>
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Content management</CardTitle>
                <CardDescription>Review and remove skill listings</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Skill</TableHead>
                      <TableHead className="hidden sm:table-cell">Teacher</TableHead>
                      <TableHead className="hidden md:table-cell">Learners</TableHead>
                      <TableHead>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(skills ?? []).map((skill) => (
                      <TableRow key={skill.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{skill.title}</span>
                            <span className="text-xs text-muted-foreground">{skill.category}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden text-muted-foreground sm:table-cell">{person(skill.teacherId).name}</TableCell>
                        <TableCell className="hidden md:table-cell">{skill.learners}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${skill.title}`}
                            onClick={() => setPendingDelete({ kind: 'skill', id: skill.id, label: skill.title })}
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
              <CardDescription>Flagged content and user reports awaiting moderation</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {stats?.reports.map((r) => (
                  <li key={r.id} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{r.title}</span>
                        <Badge variant={r.status === 'open' ? 'destructive' : 'secondary'}>
                          {r.status === 'open' ? 'Open' : 'Resolved'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{r.reason}</p>
                      <span className="text-xs text-muted-foreground">
                        Reported by {person(r.reporterId).name} · {formatDate(r.createdAt, { year: undefined })}
                      </span>
                    </div>
                    {r.status === 'open' && (
                      <Button size="sm" variant="outline" onClick={() => resolveReport(r.id)}>
                        <Check data-icon="inline-start" />
                        Mark resolved
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete {pendingDelete?.kind}?</DialogTitle>
            <DialogDescription>
              &ldquo;{pendingDelete?.label}&rdquo; will be permanently removed. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
