import type { Metadata } from 'next'
import { fetchMentionTargets } from '@/composition/people'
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
  const [facts, targets] = await Promise.all([fetchFunFacts(), fetchMentionTargets()])
  return (
    <>
      <PageIntro eyebrow={COPY.funFacts.eyebrow} title={COPY.funFacts.title}>
        <p>{COPY.funFacts.lead}</p>
      </PageIntro>
      <FunFactBrowser facts={facts} targets={targets} />
    </>
  )
}
