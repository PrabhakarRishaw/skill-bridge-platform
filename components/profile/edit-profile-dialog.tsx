'use client'

import { Pencil } from 'lucide-react'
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
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { keys } from '@/hooks/use-data'
import { studentsApi } from '@/services/api'
import type { Student } from '@/types'

const splitList = (value: FormDataEntryValue | null) =>
  String(value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

export function EditProfileDialog({ student }: { student: Student }) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [nameError, setNameError] = useState<string>()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    if (name.length < 2) {
      setNameError('Name must be at least 2 characters')
      return
    }
    setNameError(undefined)
    setSaving(true)
    const updated = await studentsApi.updateMe({
      name,
      bio: String(data.get('bio') ?? ''),
      college: String(data.get('college') ?? ''),
      department: String(data.get('department') ?? ''),
      year: String(data.get('year') ?? ''),
      location: String(data.get('location') ?? ''),
      skillsOffered: splitList(data.get('skillsOffered')),
      skillsWanted: splitList(data.get('skillsWanted')),
      socials: {
        github: String(data.get('github') ?? '') || undefined,
        linkedin: String(data.get('linkedin') ?? '') || undefined,
        portfolio: String(data.get('portfolio') ?? '') || undefined,
      },
    })
    await mutate(keys.me, updated, { revalidate: false })
    await mutate(keys.students)
    setSaving(false)
    setOpen(false)
    toast.success('Profile updated')
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Pencil data-icon="inline-start" />
        Edit profile
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Keep your details current so we can find better matches.</DialogDescription>
        </DialogHeader>
        <form id="edit-profile" onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={nameError ? true : undefined}>
                <FieldLabel htmlFor="p-name">Full name</FieldLabel>
                <Input id="p-name" name="name" defaultValue={student.name} aria-invalid={nameError ? true : undefined} />
                {nameError && <FieldError>{nameError}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="p-location">Location</FieldLabel>
                <Input id="p-location" name="location" defaultValue={student.location} />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-college">College</FieldLabel>
                <Input id="p-college" name="college" defaultValue={student.college} />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-dept">Department</FieldLabel>
                <Input id="p-dept" name="department" defaultValue={student.department} />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-year">Year</FieldLabel>
                <Input id="p-year" name="year" defaultValue={student.year} />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-github">GitHub URL</FieldLabel>
                <Input id="p-github" name="github" type="url" defaultValue={student.socials.github} />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-linkedin">LinkedIn URL</FieldLabel>
                <Input id="p-linkedin" name="linkedin" type="url" defaultValue={student.socials.linkedin} />
              </Field>
              <Field>
                <FieldLabel htmlFor="p-portfolio">Portfolio URL</FieldLabel>
                <Input id="p-portfolio" name="portfolio" type="url" defaultValue={student.socials.portfolio} />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="p-bio">Bio</FieldLabel>
              <Textarea id="p-bio" name="bio" rows={3} defaultValue={student.bio} />
            </Field>
            <Field>
              <FieldLabel htmlFor="p-offered">Skills offered</FieldLabel>
              <Input id="p-offered" name="skillsOffered" defaultValue={student.skillsOffered.join(', ')} />
              <FieldDescription>Comma-separated</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="p-wanted">Skills wanted</FieldLabel>
              <Input id="p-wanted" name="skillsWanted" defaultValue={student.skillsWanted.join(', ')} />
              <FieldDescription>Comma-separated</FieldDescription>
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="edit-profile" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
