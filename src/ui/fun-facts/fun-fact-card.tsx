import type { MentionTarget } from '@/domains/people/domain'
import type { FunFact } from '@/domains/trivia/domain'
import { SourceLinks } from '@/ui/common/source-links'
import { COPY } from '@/ui/copy'
import { MentionText } from '@/ui/people/mention-text'

interface FunFactCardProps {
  fact: FunFact
  highlighted: boolean
  targets: readonly MentionTarget[]
}

/**
 * A single fun fact.
 */
export function FunFactCard({ fact, highlighted, targets }: FunFactCardProps) {
  return (
    <article
      id={`fact-${fact.id}`}
      className={`parchment-sheet flex h-full scroll-mt-28 flex-col rounded-sm p-6 transition ${highlighted ? 'outline-4 outline-offset-4 outline-gold' : ''}`}
    >
      <p className="text-xs font-semibold tracking-wider text-moss uppercase">{COPY.funFacts.categories[fact.category]}</p>
      <h2 className="mt-2 text-xl font-semibold">{fact.headline}</h2>
      <p className="mt-2 text-ink-soft"><MentionText text={fact.detail} targets={targets} /></p>
      <SourceLinks sources={fact.sources} className="mt-auto pt-4" />
    </article>
  )
}
