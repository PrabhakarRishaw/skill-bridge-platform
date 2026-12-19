import { ArrowLeftRight, ArrowRight, Compass } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const stats = [
  { value: '2,800+', label: 'Students on campus networks' },
  { value: '480+', label: 'Skills listed to learn' },
  { value: '1,200+', label: 'Mentorships matched' },
  { value: '120+', label: 'Partner colleges' },
]

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden border-b">

      {/* Background Image with Blur */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 scale-105 bg-cover bg-center blur-[1px]"
        style={{ backgroundImage: "url('/images/skill.jpg')" }}
      />

      {/* Light Overlay */}
      <div className="absolute inset-0 -z-10 bg-white/45" />

      {/* Hero Content */}
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[1.05fr_1fr]">

        <div className="flex flex-col items-start gap-6">
          <Badge variant="secondary" className="gap-1.5">
            <ArrowLeftRight aria-hidden="true" />
            Peer-to-peer learning for college students
          </Badge>

          <h1 className="text-4xl font-extrabold text-balance sm:text-5xl lg:text-6xl">
            Learn Together.
            <br />
            <span className="text-primary">Grow Together.</span>
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">
            Trade what you know for what you want to learn. SkillBridge matches you with classmates and industry
            mentors, so every skill you teach unlocks a new one.
          </p>

          <div className="flex flex-wrap gap-3">
            <Button size="lg" className="h-11 px-5" nativeButton={false} render={<Link href="/register" />}>
              Get Started
              <ArrowRight data-icon="inline-end" />
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5"
              nativeButton={false}
              render={<Link href="/explore" />}
            >
              <Compass data-icon="inline-start" />
              Explore Skills
            </Button>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-xl shadow-primary/10">
            <Image
              src="/images/hero-students.png"
              alt="Two college students exchanging skills over a laptop in a campus library"
              width={1200}
              height={900}
              priority
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-xl border bg-card p-3 shadow-lg sm:-left-6">
            <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <ArrowLeftRight className="size-5" aria-hidden="true" />
            </span>

            <div className="flex flex-col">
              <span className="text-sm font-semibold">React ↔ Machine Learning</span>
              <span className="text-xs text-muted-foreground">
                Arjun &amp; Priya · exchange matched
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <dl className="relative mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden border-t bg-border md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1 bg-background px-4 py-6 md:px-6">
            <dt className="order-2 text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="order-1 font-heading text-2xl font-bold md:text-3xl">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}