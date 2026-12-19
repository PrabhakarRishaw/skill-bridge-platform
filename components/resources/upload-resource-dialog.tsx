'use client'

import { Upload } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { keys } from '@/hooks/use-data'
import { SKILL_CATEGORIES } from '@/lib/mock-data'
import { resourcesApi } from '@/services/api'
import type { ResourceType } from '@/types'

const typeLabels: Record<ResourceType, string> = { pdf: 'PDF document', video: 'Video tutorial', link: 'Learning link' }
const MAX_MB = 25

export function UploadResourceDialog() {
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<ResourceType>('pdf')
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title') ?? '').trim()
    const description = String(data.get('description') ?? '').trim()
    const url = String(data.get('url') ?? '').trim()
    const file = data.get('file') as File | null
    const next: Record<string, string> = {}
    if (title.length < 4) next.title = 'Title must be at least 4 characters'
    if (type === 'pdf') {
      if (!file || file.size === 0) next.file = 'Choose a PDF to upload'
      else if (file.type !== 'application/pdf') next.file = 'Only PDF files are supported'
      else if (file.size > MAX_MB * 1024 * 1024) next.file = `File must be under ${MAX_MB} MB`
    } else if (!/^https?:\/\/\S+$/.test(url)) {
      next.url = 'Enter a valid URL starting with http(s)://'
    }
    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    await resourcesApi.upload({
      title,
      description,
      type,
      category,
      url: type === 'pdf' ? undefined : url,
      file: type === 'pdf' ? (file ?? undefined) : undefined,
    })
    await mutate(keys.resources)
    setSaving(false)
    setOpen(false)
    toast.success('Resource published')
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setErrors({})
      }}
    >
      <DialogTrigger render={<Button />}>
        <Upload data-icon="inline-start" />
        Upload resource
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share a learning resource</DialogTitle>
          <DialogDescription>Notes, recorded tutorials or links that helped you learn.</DialogDescription>
        </DialogHeader>
        <form id="upload-resource" onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.title ? true : undefined}>
              <FieldLabel htmlFor="r-title">Title</FieldLabel>
              <Input id="r-title" name="title" placeholder="DBMS normalization cheat sheet" aria-invalid={errors.title ? true : undefined} />
              {errors.title && <FieldError>{errors.title}</FieldError>}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="r-type">Type</FieldLabel>
                <Select value={type} onValueChange={(v) => setType(v as ResourceType)} items={typeLabels}>
                  <SelectTrigger id="r-type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {(Object.keys(typeLabels) as ResourceType[]).map((t) => (
                        <SelectItem key={t} value={t}>
                          {typeLabels[t]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="r-category">Category</FieldLabel>
                <Select value={category} onValueChange={(v) => setCategory(v as string)}>
                  <SelectTrigger id="r-category" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {SKILL_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            {type === 'pdf' ? (
              <Field data-invalid={errors.file ? true : undefined}>
                <FieldLabel htmlFor="r-file">PDF file</FieldLabel>
                <Input id="r-file" name="file" type="file" accept="application/pdf" aria-invalid={errors.file ? true : undefined} />
                {errors.file ? <FieldError>{errors.file}</FieldError> : <FieldDescription>Up to {MAX_MB} MB</FieldDescription>}
              </Field>
            ) : (
              <Field data-invalid={errors.url ? true : undefined}>
                <FieldLabel htmlFor="r-url">{type === 'video' ? 'Video URL' : 'Link URL'}</FieldLabel>
                <Input id="r-url" name="url" type="url" placeholder="https://" aria-invalid={errors.url ? true : undefined} />
                {errors.url && <FieldError>{errors.url}</FieldError>}
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="r-desc">Description</FieldLabel>
              <Textarea id="r-desc" name="description" rows={3} placeholder="What will someone learn from this?" />
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="upload-resource" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            Publish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
