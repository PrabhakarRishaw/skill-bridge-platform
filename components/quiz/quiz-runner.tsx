'use client'

import { ArrowLeft, ArrowRight, Check, Clock, RotateCcw, Trophy, X } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import { mutate } from 'swr'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { keys } from '@/hooks/use-data'
import { cn } from '@/lib/utils'
import { quizzesApi } from '@/services/api'
import type { Quiz, QuizAttempt } from '@/types'

const formatClock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function QuizRunner({ quiz, onExit }: { quiz: Quiz; onExit: () => void }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<number[]>(() => quiz.questions.map(() => -1))
  const [secondsLeft, setSecondsLeft] = useState(quiz.durationMinutes * 60)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<QuizAttempt | null>(null)

  async function submit() {
    if (submitting || result) return
    setSubmitting(true)
    const attempt = await quizzesApi.submit(quiz.id, answers)
    await mutate(keys.quizAttempts)
    setResult(attempt)
    setSubmitting(false)
  }

  const onTimeUp = useEffectEvent(() => submit())

  useEffect(() => {
    if (result) return
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer)
          onTimeUp()
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [result])

  if (result) {
    const pct = Math.round((result.score / result.total) * 100)
    const verdict = pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good effort!' : 'Keep practising'
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <Card>
          <CardHeader className="items-center text-center">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
              <Trophy className="size-8" aria-hidden="true" />
            </span>
            <CardTitle className="text-2xl">{verdict}</CardTitle>
            <CardDescription>{quiz.title}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <p className="font-heading text-5xl font-bold text-primary">{pct}%</p>
            <p className="text-sm text-muted-foreground">
              {result.score} of {result.total} correct · finished with {formatClock(secondsLeft)} left
            </p>
            <Progress value={pct} className="w-full max-w-sm" aria-label="Score" />
          </CardContent>
          <CardFooter className="justify-center gap-2">
            <Button variant="outline" onClick={onExit}>
              <ArrowLeft data-icon="inline-start" />
              All quizzes
            </Button>
            <Button
              onClick={() => {
                setResult(null)
                setIndex(0)
                setAnswers(quiz.questions.map(() => -1))
                setSecondsLeft(quiz.durationMinutes * 60)
              }}
            >
              <RotateCcw data-icon="inline-start" />
              Retake
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Answer review</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4">
              {quiz.questions.map((q, i) => {
                const correct = answers[i] === q.answer
                return (
                  <li key={q.id} className="flex gap-3">
                    <span
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full',
                        correct ? 'bg-primary text-primary-foreground' : 'bg-destructive/10 text-destructive',
                      )}
                    >
                      {correct ? <Check className="size-3.5" aria-label="Correct" /> : <X className="size-3.5" aria-label="Incorrect" />}
                    </span>
                    <div className="flex flex-col gap-1 text-sm">
                      <span className="font-medium">{q.question}</span>
                      {!correct && (
                        <span className="text-muted-foreground">
                          Your answer: {answers[i] >= 0 ? q.options[answers[i]] : 'Not answered'}
                        </span>
                      )}
                      <span className="text-primary">Correct: {q.options[q.answer]}</span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>
      </div>
    )
  }

  const question = quiz.questions[index]
  const answered = answers.filter((a) => a >= 0).length
  const isLast = index === quiz.questions.length - 1
  const lowTime = secondsLeft <= 30

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" onClick={onExit}>
          <ArrowLeft data-icon="inline-start" />
          Exit
        </Button>
        <div
          role="timer"
          aria-live={lowTime ? 'assertive' : 'off'}
          className={cn(
            'flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-sm tabular-nums',
            lowTime && 'border-destructive text-destructive',
          )}
        >
          <Clock className="size-4" aria-hidden="true" />
          {formatClock(secondsLeft)}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">{quiz.title}</span>
          <span className="text-muted-foreground">
            Question {index + 1} of {quiz.questions.length}
          </span>
        </div>
        <Progress value={((index + 1) / quiz.questions.length) * 100} aria-label="Quiz progress" />
      </div>

      <Card>
        <CardHeader>
          <Badge variant="secondary" className="w-fit">
            {quiz.category}
          </Badge>
          <CardTitle className="text-lg leading-snug text-pretty">{question.question}</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            key={question.id}
            value={answers[index] >= 0 ? String(answers[index]) : ''}
            onValueChange={(v) => setAnswers((prev) => prev.map((a, i) => (i === index ? Number(v) : a)))}
            aria-label="Answer options"
            className="flex flex-col gap-2"
          >
            {question.options.map((option, i) => (
              <Field
                key={option}
                orientation="horizontal"
                className={cn(
                  'rounded-lg border p-4 transition-colors hover:bg-muted',
                  answers[index] === i && 'border-primary bg-secondary hover:bg-secondary',
                )}
              >
                <RadioGroupItem value={String(i)} id={`${question.id}-${i}`} />
                <FieldLabel htmlFor={`${question.id}-${i}`} className="flex-1 font-normal">
                  {option}
                </FieldLabel>
              </Field>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="justify-between">
          <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
            <ArrowLeft data-icon="inline-start" />
            Previous
          </Button>
          {isLast ? (
            <Button onClick={submit} disabled={submitting}>
              {submitting && <Spinner data-icon="inline-start" />}
              Submit ({answered}/{quiz.questions.length})
            </Button>
          ) : (
            <Button onClick={() => setIndex((i) => i + 1)}>
              Next
              <ArrowRight data-icon="inline-end" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
}
