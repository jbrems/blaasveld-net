import type { FunFact } from '@/domains/trivia/domain'
import { COPY } from '@/ui/copy'

interface FunFactCardProps {
  fact: FunFact
  highlighted: boolean
}

/**
 * A single fun fact.
 */
export function FunFactCard({ fact, highlighted }: FunFactCardProps) {
  return (
    <article
      id={`fact-${fact.id}`}
      className={`parchment-sheet flex h-full scroll-mt-28 flex-col rounded-sm p-6 transition ${highlighted ? 'outline-4 outline-offset-4 outline-gold' : ''}`}
    >
      <p className="text-xs font-semibold tracking-wider text-moss uppercase">{COPY.funFacts.categories[fact.category]}</p>
      <h2 className="mt-2 text-xl font-semibold">{fact.headline}</h2>
      <p className="mt-2 text-ink-soft">{fact.detail}</p>
    </article>
  )
}
