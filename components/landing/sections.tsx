import { ArrowRight, CalendarCheck, Quote, Search, UserPlus } from 'lucide-react'
import Link from 'next/link'
import { Rating } from '@/components/shared/rating'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { mentors, skills, students } from '@/lib/mock-data'

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <span className="text-sm font-semibold text-primary">{eyebrow}</span>
      <h2 className="text-3xl font-bold text-balance md:text-4xl">{title}</h2>
      <p className="leading-relaxed text-pretty text-muted-foreground">{description}</p>
    </div>
  )
}

const steps = [
  {
    icon: UserPlus,
    title: 'Build your skill profile',
    text: 'List the skills you can teach and the ones you want to learn. Add your college, department and links.',
  },
  {
    icon: Search,
    title: 'Get matched instantly',
    text: 'We suggest exchange partners whose offers mirror your wants, plus mentors from top companies.',
  },
  {
    icon: CalendarCheck,
    title: 'Learn in focused sessions',
    text: 'Schedule sessions, chat, share resources and track your progress with quizzes.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-10 px-4 py-20 md:px-6">
      <SectionHeading
        eyebrow="How it works"
        title="A fair trade for knowledge"
        description="No fees, no gatekeeping. Your time teaching earns you time learning."
      />
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title}>
            <Card className="h-full">
              <CardHeader className="flex flex-col gap-4">
                <div className="flex w-full items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-sm font-semibold text-muted-foreground">Step {i + 1}</span>
                </div>
                <CardTitle className="text-lg">{step.title}</CardTitle>
                <CardDescription className="leading-relaxed">{step.text}</CardDescription>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function PopularSkills() {
  const popular = [...skills].sort((a, b) => b.learners - a.learners).slice(0, 6)
  return (
    <section id="skills" className="scroll-mt-20 border-y bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-20 md:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Popular skills"
            title="What students are learning right now"
            description="Taught by peers who have already been where you are."
          />
          <Button variant="outline" nativeButton={false} render={<Link href="/explore" />}>
            View all skills
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((skill) => {
            const teacher = students.find((s) => s.id === skill.teacherId)
            return (
              <li key={skill.id}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{skill.category}</Badge>
                      <Badge variant="outline">{skill.difficulty}</Badge>
                    </div>
                    <CardTitle className="text-base">{skill.title}</CardTitle>
                    <CardDescription className="line-clamp-2 leading-relaxed">{skill.description}</CardDescription>
                  </CardHeader>
                  <CardFooter className="mt-auto justify-between">
                    <span className="flex items-center gap-2 text-sm">
                      {teacher && <UserAvatar name={teacher.name} src={teacher.avatar} size="sm" />}
                      {teacher?.name}
                    </span>
                    <span className="text-sm text-muted-foreground">{skill.learners} learners</span>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function FeaturedMentors() {
  return (
    <section id="mentors" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-10 px-4 py-20 md:px-6">
      <SectionHeading
        eyebrow="Featured mentors"
        title="Guidance from people who ship"
        description="Engineers, designers and researchers who volunteer an hour a week for students."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {mentors.slice(0, 4).map((mentor) => (
          <li key={mentor.id}>
            <Card className="h-full">
              <CardHeader className="flex flex-col items-start gap-3">
                <UserAvatar name={mentor.name} src={mentor.avatar} size="lg" className="size-14" />
                <div className="flex flex-col gap-0.5">
                  <CardTitle className="text-base">{mentor.name}</CardTitle>
                  <CardDescription>
                    {mentor.title} · {mentor.company}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {mentor.expertise.slice(0, 3).map((e) => (
                  <Badge key={e} variant="outline">
                    {e}
                  </Badge>
                ))}
              </CardContent>
              <CardFooter className="mt-auto justify-between">
                <Rating value={mentor.rating} count={mentor.reviews} />
                <span className="text-sm text-muted-foreground">{mentor.experienceYears} yrs</span>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}

const testimonials = [
  {
    quote:
      'I taught React to three juniors and in return learned enough ML to ship my final-year project. It never felt like a transaction.',
    studentId: 'u1',
  },
  {
    quote:
      'Vikram’s system design sessions were the reason I cleared my Google interview. Booking a mentor took two minutes.',
    studentId: 'u2',
  },
  {
    quote:
      'As a designer, finding developers who wanted to learn Figma was gold. I now pair with them on every hackathon.',
    studentId: 'u4',
  },
]

export function Testimonials() {
  return (
    <section id="testimonials" className="scroll-mt-20 border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-20 md:px-6">
        <SectionHeading
          eyebrow="Student stories"
          title="Built by students, loved by campuses"
          description="Real outcomes from students across IITs, NITs, BITS and VIT."
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => {
            const student = students.find((s) => s.id === t.studentId)!
            return (
              <li key={t.studentId}>
                <figure className="flex h-full flex-col gap-6 rounded-xl border bg-background p-6">
                  <Quote className="size-6 text-primary" aria-hidden="true" />
                  <blockquote className="flex-1 leading-relaxed text-pretty">{t.quote}</blockquote>
                  <figcaption className="flex items-center gap-3">
                    <UserAvatar name={student.name} src={student.avatar} />
                    <span className="flex flex-col">
                      <span className="text-sm font-semibold">{student.name}</span>
                      <span className="text-xs text-muted-foreground">{student.college}</span>
                    </span>
                  </figcaption>
                </figure>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function CallToAction() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-6 py-10 text-primary-foreground md:flex-row md:items-center md:px-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-balance md:text-3xl">Your next skill is one exchange away.</h2>
          <p className="text-primary-foreground/80">Join free with your college email.</p>
        </div>
        <Button size="lg" variant="secondary" className="h-11 px-5" nativeButton={false} render={<Link href="/register" />}>
          Create your profile
          <ArrowRight data-icon="inline-end" />
        </Button>
      </div>
    </section>
  )
}
