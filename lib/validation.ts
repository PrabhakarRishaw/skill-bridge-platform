export type FieldErrors<T extends string> = Partial<Record<T, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(value: string) {
  if (!value.trim()) return 'Email is required'
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address'
  return undefined
}

export function validatePassword(value: string) {
  if (!value) return 'Password is required'
  if (value.length < 8) return 'Use at least 8 characters'
  if (!/[A-Z]/.test(value) || !/[0-9]/.test(value)) return 'Include an uppercase letter and a number'
  return undefined
}

export function passwordStrength(value: string) {
  let score = 0
  if (value.length >= 8) score++
  if (/[A-Z]/.test(value)) score++
  if (/[0-9]/.test(value)) score++
  if (/[^A-Za-z0-9]/.test(value)) score++
  return score
}

export function hasErrors(errors: Record<string, string | undefined>) {
  return Object.values(errors).some(Boolean)
}
