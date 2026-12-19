'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { PasswordInput } from '@/components/auth/password-input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { authApi, isMockMode, tokenStore } from '@/services/api'
import { hasErrors, validateEmail } from '@/lib/validation'

export function LoginForm() {
  const router = useRouter()
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    const next = { email: validateEmail(email), password: password ? undefined : 'Password is required' }
    setErrors(next)
    if (hasErrors(next)) return

    setSubmitting(true)
    try {
      const res = await authApi.login(email, password)
      tokenStore.set(res.access, res.refresh)
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`)
      router.push('/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to log in')
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Log in with your college email to continue learning.</p>
      </div>
      {isMockMode && (
        <Alert>
          <AlertDescription>Demo mode: any valid email and password will sign you in as Arjun.</AlertDescription>
        </Alert>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <FieldGroup>
          <Field data-invalid={errors.email ? true : undefined}>
            <FieldLabel htmlFor="email">College email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.ac.in"
              defaultValue="arjun.mehta@iitd.ac.in"
              aria-invalid={errors.email ? true : undefined}
            />
            {errors.email && <FieldError>{errors.email}</FieldError>}
          </Field>
          <Field data-invalid={errors.password ? true : undefined}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={errors.password ? true : undefined}
            />
            {errors.password && <FieldError>{errors.password}</FieldError>}
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="remember" name="remember" defaultChecked />
            <FieldLabel htmlFor="remember" className="font-normal">
              Keep me signed in
            </FieldLabel>
          </Field>
          <Button type="submit" size="lg" className="h-10" disabled={submitting}>
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting ? 'Signing in…' : 'Log in'}
          </Button>
          <FieldDescription className="text-center">
            New to SkillBridge?{' '}
            <Link href="/register" className="text-primary hover:underline">
              Create an account
            </Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </div>
  )
}
