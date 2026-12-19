'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { mutate } from 'swr'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { keys, useCurrentUser } from '@/hooks/use-data'
import { exchangesApi } from '@/services/api'
import type { Student } from '@/types'

export function RequestExchangeDialog({
  partner,
  defaultWant,
  open,
  onOpenChange,
}: {
  partner: Student | null
  defaultWant?: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { data: me } = useCurrentUser()
  const [offer, setOffer] = useState<string | null>(null)
  const [want, setWant] = useState<string | null>(null)
  const [error, setError] = useState<string>()
  const [sending, setSending] = useState(false)

  const offerValue = offer ?? me?.skillsOffered[0] ?? ''
  const wantValue = want ?? defaultWant ?? partner?.skillsOffered[0] ?? ''

  function reset(next: boolean) {
    if (!next) {
      setOffer(null)
      setWant(null)
      setError(undefined)
    }
    onOpenChange(next)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!partner) return
    const message = String(new FormData(event.currentTarget).get('message') ?? '').trim()
    if (message.length < 10) {
      setError('Write at least 10 characters so they know what you have in mind')
      return
    }
    setSending(true)
    await exchangesApi.create({ partnerId: partner.id, offer: offerValue, want: wantValue, message })
    await mutate(keys.exchanges)
    setSending(false)
    toast.success(`Exchange request sent to ${partner.name.split(' ')[0]}`)
    reset(false)
  }

  const wantOptions = Array.from(new Set([...(partner?.skillsOffered ?? []), ...(defaultWant ? [defaultWant] : [])]))

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Request a skill exchange</DialogTitle>
          <DialogDescription>Propose a fair trade. They can accept, decline or reply in chat.</DialogDescription>
        </DialogHeader>
        {partner && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <UserAvatar name={partner.name} src={partner.avatar} />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{partner.name}</span>
              <span className="text-xs text-muted-foreground">
                {partner.department} · {partner.college}
              </span>
            </div>
          </div>
        )}
        <form id="request-exchange" onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="ex-offer">I will teach</FieldLabel>
                <Select value={offerValue} onValueChange={(v) => setOffer(v as string)}>
                  <SelectTrigger id="ex-offer" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {me?.skillsOffered.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="ex-want">I want to learn</FieldLabel>
                <Select value={wantValue} onValueChange={(v) => setWant(v as string)}>
                  <SelectTrigger id="ex-want" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {wantOptions.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="ex-message">Message</FieldLabel>
              <Textarea
                id="ex-message"
                name="message"
                rows={4}
                placeholder="Hi! I'd love to learn from you. I'm free weekday evenings…"
                aria-invalid={error ? true : undefined}
              />
              {error && <FieldError>{error}</FieldError>}
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="request-exchange" disabled={sending}>
            {sending && <Spinner data-icon="inline-start" />}
            Send request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
