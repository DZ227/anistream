import { Suspense } from 'react'
import SearchResultsClient from './SearchResultsClient'

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg flex items-center justify-center text-muted">Loading...</div>}>
      <SearchResultsClient initialQuery={searchParams.q ?? ''} />
    </Suspense>
  )
}