'use client'

import { ArrowLeft, MailCheck } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { authApi } from '@/services/api'
import { validateEmail } from '@/lib/validation'

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string>()
  const [sentTo, setSentTo] = useState<string>()
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '')
    const message = validateEmail(email)
    setError(message)
    if (message) return
    setSubmitting(true)
    await authApi.forgotPassword(email)
    setSubmitting(false)
    setSentTo(email)
  }

  if (sentTo) {
    return (
      <div className="flex flex-col items-start gap-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
          <MailCheck className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold">Check your inbox</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We sent a password reset link to <span className="font-medium text-foreground">{sentTo}</span>. The link
          expires in 30 minutes.
        </p>
        <Button nativeButton={false} render={<Link href="/reset-password?token=demo-token" />}>
          Open reset link (demo)
        </Button>
        <Button variant="link" className="px-0" onClick={() => setSentTo(undefined)}>
          Use a different email
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">Forgot your password?</h1>
        <p className="text-sm text-muted-foreground">Enter your college email and we will send you a reset link.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <FieldGroup>
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor="email">College email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.ac.in"
              aria-invalid={error ? true : undefined}
            />
            {error && <FieldError>{error}</FieldError>}
          </Field>
          <Button type="submit" size="lg" className="h-10" disabled={submitting}>
            {submitting && <Spinner data-icon="inline-start" />}
            Send reset link
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
            <ArrowLeft data-icon="inline-start" />
            Back to login
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}
