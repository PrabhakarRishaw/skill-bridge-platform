import type { Metadata } from 'next'
import { MentorshipView } from '@/components/mentorship/mentorship-view'

export const metadata: Metadata = { title: 'Mentorship' }

export default function MentorshipPage() {
  return <MentorshipView />
}
