'use client'

import { CircleCheck } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { PasswordInput } from '@/components/auth/password-input'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { authApi } from '@/services/api'
import { hasErrors, validatePassword } from '@/lib/validation'

function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? ''
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const password = String(data.get('password') ?? '')
    const confirm = String(data.get('confirm') ?? '')
    const next = {
      password: validatePassword(password),
      confirm: confirm !== password ? 'Passwords do not match' : undefined,
    }
    setErrors(next)
    if (hasErrors(next)) return
    setSubmitting(true)
    await authApi.resetPassword(token, password)
    setSubmitting(false)
    setDone(true)
  }

  if (done) {
    return (
      <div className="flex flex-col items-start gap-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold">Password updated</h1>
        <p className="text-sm text-muted-foreground">You can now log in with your new password.</p>
        <Button nativeButton={false} render={<Link href="/login" />}>
          Continue to login
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">Set a new password</h1>
        <p className="text-sm text-muted-foreground">Choose a strong password you have not used before.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <FieldGroup>
          <Field data-invalid={errors.password ? true : undefined}>
            <FieldLabel htmlFor="password">New password</FieldLabel>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              aria-invalid={errors.password ? true : undefined}
            />
            {errors.password ? (
              <FieldError>{errors.password}</FieldError>
            ) : (
              <FieldDescription>8+ characters with an uppercase letter and a number.</FieldDescription>
            )}
          </Field>
          <Field data-invalid={errors.confirm ? true : undefined}>
            <FieldLabel htmlFor="confirm">Confirm new password</FieldLabel>
            <PasswordInput
              id="confirm"
              name="confirm"
              autoComplete="new-password"
              aria-invalid={errors.confirm ? true : undefined}
            />
            {errors.confirm && <FieldError>{errors.confirm}</FieldError>}
          </Field>
          <Button type="submit" size="lg" className="h-10" disabled={submitting}>
            {submitting && <Spinner data-icon="inline-start" />}
            Update password
          </Button>
        </FieldGroup>
      </form>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <ResetPasswordForm />
    </Suspense>
  )
}
