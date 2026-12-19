'use client'

import { Clock, ListChecks, Play } from 'lucide-react'
import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { QuizRunner } from '@/components/quiz/quiz-runner'
import { CardGridSkeleton } from '@/components/shared/card-grid-skeleton'
import { PageHeader } from '@/components/shared/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useQuizAttempts, useQuizzes } from '@/hooks/use-data'
import { formatDate } from '@/lib/format'
import type { Quiz } from '@/types'

const chartConfig = { score: { label: 'Best score %', color: 'var(--chart-1)' } } satisfies ChartConfig

export function QuizView() {
  const { data: quizzes, isLoading } = useQuizzes()
  const { data: attempts } = useQuizAttempts()
  const [active, setActive] = useState<Quiz | null>(null)
  const [category, setCategory] = useState('All')

  if (active) return <QuizRunner quiz={active} onExit={() => setActive(null)} />

  const all = quizzes ?? []
  const categories = ['All', ...Array.from(new Set(all.map((q) => q.category)))]
  const visible = all.filter((q) => category === 'All' || q.category === category)
  const history = [...(attempts ?? [])].sort((a, b) => b.takenAt.localeCompare(a.takenAt))

  const best = (quizId: string) => {
    const mine = history.filter((a) => a.quizId === quizId)
    return mine.length ? Math.max(...mine.map((a) => Math.round((a.score / a.total) * 100))) : null
  }
  const chartData = all
    .map((q) => ({ quiz: q.title.split(' ').slice(0, 2).join(' '), score: best(q.id) }))
    .filter((d): d is { quiz: string; score: number } => d.score !== null)
  const average = history.length
    ? Math.round(history.reduce((acc, a) => acc + (a.score / a.total) * 100, 0) / history.length)
    : 0

  return (
    <>
      <PageHeader title="Quizzes & assessment" description="Timed MCQ tests to validate what you've learned." />

      <div role="group" aria-label="Quiz category" className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <Button
            key={c}
            size="sm"
            variant={category === c ? 'default' : 'outline'}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className="shrink-0 rounded-full"
          >
            {c}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <CardGridSkeleton count={3} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((quiz) => {
            const score = best(quiz.id)
            return (
              <li key={quiz.id}>
                <Card className="h-full">
                  <CardHeader className="flex flex-col gap-2">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{quiz.category}</Badge>
                      <Badge variant="outline">{quiz.difficulty}</Badge>
                    </div>
                    <CardTitle className="text-base">{quiz.title}</CardTitle>
                    <CardDescription className="flex items-center gap-4 text-xs">
                      <span className="flex items-center gap-1">
                        <ListChecks className="size-3.5" aria-hidden="true" />
                        {quiz.questions.length} questions
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {quiz.durationMinutes} min
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {score === null ? 'Not attempted yet' : (
                        <>
                          Best score: <span className="font-semibold text-foreground">{score}%</span>
                        </>
                      )}
                    </p>
                  </CardContent>
                  <CardFooter className="mt-auto">
                    <Button className="w-full" onClick={() => setActive(quiz)}>
                      <Play data-icon="inline-start" />
                      {score === null ? 'Start quiz' : 'Retake quiz'}
                    </Button>
                  </CardFooter>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Performance</CardTitle>
            <CardDescription>
              Best score per quiz · average across all attempts: <span className="font-medium text-foreground">{average}%</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-60 w-full">
              <BarChart data={chartData} margin={{ left: -16 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="quiz" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="score" fill="var(--color-score)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent attempts</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quiz</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.slice(0, 6).map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="max-w-40 truncate font-medium">{all.find((q) => q.id === a.quizId)?.title}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(a.takenAt, { year: undefined })}</TableCell>
                    <TableCell className="text-right font-medium">
                      {a.score}/{a.total}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
