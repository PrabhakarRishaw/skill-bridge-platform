'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type * as React from 'react'

// React 19 + Next.js 16 development warning filter.
// next-themes injects an inline script to prevent theme flicker.
// This filters only that specific warning.
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  const originalError = console.error

  console.error = (...args: unknown[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Encountered a script tag while rendering React component')
    ) {
      return
    }

    originalError(...args)
  }
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      {children}
    </NextThemesProvider>
  )
}