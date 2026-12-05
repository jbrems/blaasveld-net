import type { Metadata } from 'next'
import { fetchFunFacts } from '@/composition/trivia'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { FunFactBrowser } from '@/ui/fun-facts/fun-fact-browser'

export const metadata: Metadata = {
  title: COPY.funFacts.eyebrow,
  description: COPY.funFacts.description,
  alternates: { canonical: '/weetjes' },
}

/**
 * All fun facts, filterable by category.
 */
export default async function FunFactsPage() {
  const facts = await fetchFunFacts()
  return (
    <>
      <PageIntro eyebrow={COPY.funFacts.eyebrow} title={COPY.funFacts.title}>
        <p>{COPY.funFacts.lead}</p>
      </PageIntro>
      <FunFactBrowser facts={facts} />
    </>
  )
}
