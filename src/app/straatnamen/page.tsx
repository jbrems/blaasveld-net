import type { Metadata } from 'next'
import { fetchMentionTargets, fetchPeople } from '@/composition/people'
import { fetchStreetMap } from '@/composition/quiz'
import { fetchStreetNames } from '@/composition/street-names'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { StreetNameExplorer } from '@/ui/street-names/street-name-explorer'

export const metadata: Metadata = {
  title: COPY.streetNames.eyebrow,
  description: COPY.streetNames.description,
  alternates: { canonical: '/straatnamen' },
}

/**
 * The street names of Groot Blaasveld explained on a map.
 */
export default async function StreetNamesPage() {
  const [streetMap, streetNames, people, targets] = await Promise.all([
    fetchStreetMap('groot-blaasveld'),
    fetchStreetNames(),
    fetchPeople(),
    fetchMentionTargets(),
  ])
  const personLinks = people.map(({ id, slug, name }) => ({ id, slug, name }))
  return (
    <>
      <PageIntro eyebrow={COPY.streetNames.eyebrow} title={COPY.streetNames.title}>
        <p>{COPY.streetNames.lead}</p>
      </PageIntro>
      <StreetNameExplorer streetMap={streetMap} streetNames={streetNames} people={personLinks} targets={targets} />
      <p className="container-page mt-6 text-sm text-ink-soft">{COPY.streetNames.sources}</p>
    </>
  )
}
