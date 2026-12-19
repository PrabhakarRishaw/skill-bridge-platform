'use client'

import { Download, ExternalLink, FileText, Link2, PlayCircle, Search, SearchX, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { UploadResourceDialog } from '@/components/resources/upload-resource-dialog'
import { CardGridSkeleton } from '@/components/shared/card-grid-skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { usePeople, useResources } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import { SKILL_CATEGORIES } from '@/lib/mock-data'
import type { Resource, ResourceType } from '@/types'

const typeMeta: Record<ResourceType, { label: string; icon: LucideIcon }> = {
  pdf: { label: 'PDF', icon: FileText },
  video: { label: 'Video', icon: PlayCircle },
  link: { label: 'Link', icon: Link2 },
}

function download(resource: Resource) {
  if (resource.type === 'pdf') {
    const blob = new Blob([`${resource.title}\n\n${resource.description}\n\nShared on SkillBridge.`], { type: 'text/plain' })
    const href = resource.url !== '#' ? resource.url : URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = href
    a.download = `${resource.title.replace(/[^\w]+/g, '-').toLowerCase()}${resource.url !== '#' ? '.pdf' : '.txt'}`
    a.click()
    if (href.startsWith('blob:')) URL.revokeObjectURL(href)
    toast.success('Download started')
  } else {
    window.open(resource.url, '_blank', 'noopener,noreferrer')
  }
}

export function ResourcesView() {
  const { data: resources, isLoading } = useResources()
  const person = usePeople()
  const [query, setQuery] = useState('')
  const [type, setType] = useState<'all' | ResourceType>('all')
  const [category, setCategory] = useState('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (resources ?? []).filter(
      (r) =>
        (!q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)) &&
        (type === 'all' || r.type === type) &&
        (category === 'All' || r.category === category),
    )
  }, [resources, query, type, category])

  return (
    <>
      <PageHeader
        title="Learning resources"
        description="Notes, recorded tutorials and links curated by students."
        actions={<UploadResourceDialog />}
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={type} onValueChange={(v) => setType(v as typeof type)}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pdf">PDFs</TabsTrigger>
            <TabsTrigger value="video">Videos</TabsTrigger>
            <TabsTrigger value="link">Links</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-3 sm:flex-row">
          <InputGroup className="sm:w-72">
            <InputGroupInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resources…" aria-label="Search resources" />
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
          </InputGroup>
          <Select value={category} onValueChange={(v) => setCategory(v as string)}>
            <SelectTrigger className="w-full sm:w-48" aria-label="Category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {['All', ...SKILL_CATEGORIES].map((c) => (
                  <SelectItem key={c} value={c}>
                    {c === 'All' ? 'All categories' : c}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <CardGridSkeleton />
      ) : filtered.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No resources found</EmptyTitle>
            <EmptyDescription>Try another search, or be the first to upload one.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((r) => {
            const { label, icon: Icon } = typeMeta[r.type]
            const author = person(r.authorId)
            return (
              <li key={r.id}>
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-col gap-1">
                      <CardTitle className="text-base leading-snug">{r.title}</CardTitle>
                      <CardDescription className="text-xs">
                        by {author.name} · {formatDate(r.uploadedAt, { year: undefined })}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{r.description}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{label}</Badge>
                      <Badge variant="outline">{r.category}</Badge>
                      {r.size && <span className="text-xs text-muted-foreground">{r.size}</span>}
                    </div>
                  </CardContent>
                  <CardFooter className="mt-auto justify-between">
                    <span className="text-xs text-muted-foreground">{r.downloads.toLocaleString('en-IN')} downloads</span>
                    <Button size="sm" variant={r.type === 'pdf' ? 'default' : 'outline'} onClick={() => download(r)}>
                      {r.type === 'pdf' ? <Download data-icon="inline-start" /> : <ExternalLink data-icon="inline-start" />}
                      {r.type === 'pdf' ? 'Download' : r.type === 'video' ? 'Watch' : 'Open'}
                    </Button>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
