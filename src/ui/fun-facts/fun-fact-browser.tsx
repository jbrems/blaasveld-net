'use client'

import { useState } from 'react'
import type { MentionTarget } from '@/domains/people/domain'
import { filterByCategory, type FactCategory, type FunFact } from '@/domains/trivia/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { CategoryFilter } from './category-filter'
import { FunFactCard } from './fun-fact-card'
import { pickAnother } from './pick-random'

const scrollToFact = (id: string) =>
  document.getElementById(`fact-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })

/**
 * Browse the fun facts by category, or let chance pick one.
 */
export function FunFactBrowser({ facts, targets }: { facts: readonly FunFact[], targets: readonly MentionTarget[] }) {
  const [category, setCategory] = useState<FactCategory>()
  const [highlightedId, setHighlightedId] = useState<string>()
  const visible = filterByCategory(facts, category)

  const surprise = () => {
    const ids = facts.map(fact => fact.id)
    const id = pickAnother(ids, highlightedId)
    if (!id) {
      return
    }
    setCategory(undefined)
    setHighlightedId(id)
    requestAnimationFrame(() => scrollToFact(id))
  }

  return (
    <div className="container-page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <CategoryFilter selected={category} onSelect={setCategory} />
        <button type="button" onClick={surprise} className="rounded-full bg-gold px-5 py-2 font-semibold text-parchment hover:bg-ink">
          {COPY.funFacts.surprise}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{fill(COPY.funFacts.shown, { count: visible.length })}</p>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map(fact => (
          <li key={fact.id}><FunFactCard fact={fact} highlighted={fact.id === highlightedId} targets={targets} /></li>
        ))}
      </ul>
    </div>
  )
}
