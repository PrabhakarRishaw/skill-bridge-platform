import type { Metadata } from 'next'
import { ExchangeView } from '@/components/exchange/exchange-view'

export const metadata: Metadata = { title: 'Skill Exchange' }

export default function ExchangePage() {
  return <ExchangeView />
}
