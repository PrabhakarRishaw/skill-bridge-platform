import { Quote } from 'lucide-react'
import Image from 'next/image'
import { Logo } from '@/components/logo'
import { ThemeToggle } from '@/components/theme-toggle'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col p-6 md:p-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden bg-muted lg:block">
        <Image
          src="/images/hero-students.png"
          alt=""
          fill
          sizes="50vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-x-8 bottom-8 flex flex-col gap-4 rounded-2xl border bg-card/90 p-6 backdrop-blur">
          <Quote className="size-5 text-primary" aria-hidden="true" />
          <p className="leading-relaxed text-pretty">
            I traded two weeks of React lessons for an ML crash course — and landed my internship because of it.
          </p>
          <p className="text-sm text-muted-foreground">Priya Sharma · BITS Pilani</p>
        </div>
      </aside>
    </div>
  )
}
