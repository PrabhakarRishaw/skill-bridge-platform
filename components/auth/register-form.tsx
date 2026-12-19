'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { PasswordInput } from '@/components/auth/password-input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Spinner } from '@/components/ui/spinner'
import { authApi, tokenStore } from '@/services/api'
import { hasErrors, passwordStrength, validateEmail, validatePassword } from '@/lib/validation'

type Errors = Partial<Record<'name' | 'email' | 'college' | 'password' | 'confirm' | 'terms', string>>

const strengthLabels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

export function RegisterForm() {
  const router = useRouter()
  const [errors, setErrors] = useState<Errors>({})
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const strength = passwordStrength(password)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '')
    const college = String(data.get('college') ?? '').trim()
    const confirm = String(data.get('confirm') ?? '')
    const next: Errors = {
      name: name.length < 2 ? 'Enter your full name' : undefined,
      email: validateEmail(email),
      college: college ? undefined : 'College name is required',
      password: validatePassword(password),
      confirm: confirm !== password ? 'Passwords do not match' : undefined,
      terms: data.get('terms') ? undefined : 'Please accept the community guidelines',
    }
    setErrors(next)
    if (hasErrors(next)) return

    setSubmitting(true)
    try {
      const res = await authApi.register({ name, email, college, password })
      tokenStore.set(res.access, res.refresh)
      toast.success('Account created! Complete your profile to get matched.')
      router.push('/dashboard')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to register')
      setSubmitting(false)
    }
  }

  const invalid = (key: keyof Errors) => (errors[key] ? true : undefined)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold">Create your student account</h1>
        <p className="text-sm text-muted-foreground">Start exchanging skills with students across India.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <FieldGroup>
          <Field data-invalid={invalid('name')}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input id="name" name="name" autoComplete="name" placeholder="Arjun Mehta" aria-invalid={invalid('name')} />
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </Field>
          <Field data-invalid={invalid('email')}>
            <FieldLabel htmlFor="email">College email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@college.ac.in"
              aria-invalid={invalid('email')}
            />
            {errors.email && <FieldError>{errors.email}</FieldError>}
          </Field>
          <Field data-invalid={invalid('college')}>
            <FieldLabel htmlFor="college">College</FieldLabel>
            <Input
              id="college"
              name="college"
              placeholder="IIT Delhi"
              autoComplete="organization"
              aria-invalid={invalid('college')}
            />
            {errors.college && <FieldError>{errors.college}</FieldError>}
          </Field>
          <Field data-invalid={invalid('password')}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={invalid('password')}
              aria-describedby="password-strength"
            />
            {password && (
              <div id="password-strength" className="flex items-center gap-3">
                <Progress value={(strength / 4) * 100} className="flex-1" aria-label="Password strength" />
                <span className="w-16 text-right text-xs text-muted-foreground">{strengthLabels[strength]}</span>
              </div>
            )}
            {errors.password ? (
              <FieldError>{errors.password}</FieldError>
            ) : (
              <FieldDescription>8+ characters with an uppercase letter and a number.</FieldDescription>
            )}
          </Field>
          <Field data-invalid={invalid('confirm')}>
            <FieldLabel htmlFor="confirm">Confirm password</FieldLabel>
            <PasswordInput id="confirm" name="confirm" autoComplete="new-password" aria-invalid={invalid('confirm')} />
            {errors.confirm && <FieldError>{errors.confirm}</FieldError>}
          </Field>
          <Field orientation="horizontal" data-invalid={invalid('terms')}>
            <Checkbox id="terms" name="terms" aria-invalid={invalid('terms')} />
            <FieldLabel htmlFor="terms" className="font-normal">
              I agree to the community guidelines
            </FieldLabel>
          </Field>
          {errors.terms && <FieldError>{errors.terms}</FieldError>}
          <Button type="submit" size="lg" className="h-10" disabled={submitting}>
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
          <FieldDescription className="text-center">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:underline">
              Log in
            </Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </div>
  )
}
