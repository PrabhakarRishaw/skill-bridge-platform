import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ExploreView } from '@/components/explore/explore-view'
import { CardGridSkeleton } from '@/components/shared/card-grid-skeleton'

export const metadata: Metadata = { title: 'Explore Skills' }

export default function ExplorePage() {
  return (
    <Suspense fallback={<CardGridSkeleton />}>
      <ExploreView />
    </Suspense>
  )
}
