import type { Metadata } from 'next'
import { QuizView } from '@/components/quiz/quiz-view'

export const metadata: Metadata = { title: 'Quizzes & Assessment' }

export default function QuizPage() {
  return <QuizView />
}
