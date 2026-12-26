import type { Metadata } from 'next'
import { fetchMentionTargets, fetchPeople } from '@/composition/people'
import { fetchNamedPlaces } from '@/composition/places'
import { fetchStreetMap } from '@/composition/quiz'
import { fetchStreetNames } from '@/composition/street-names'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { NameExplorer } from '@/ui/names/name-explorer'

export const metadata: Metadata = {
  title: COPY.names.eyebrow,
  description: COPY.names.description,
  alternates: { canonical: '/kaart' },
}

/**
 * The street names and the notable places of Groot Blaasveld, and where their names come from, on one map.
 */
export default async function NamesPage() {
  const [streetMap, streetNames, places, people, targets] = await Promise.all([
    fetchStreetMap('groot-blaasveld'),
    fetchStreetNames(),
    fetchNamedPlaces(),
    fetchPeople(),
    fetchMentionTargets(),
  ])
  const personLinks = people.map(({ id, slug, name }) => ({ id, slug, name }))
  return (
    <>
      <PageIntro eyebrow={COPY.names.eyebrow} title={COPY.names.title}>
        <p>{COPY.names.lead}</p>
      </PageIntro>
      <NameExplorer streetMap={streetMap} streetNames={streetNames} places={places} people={personLinks} targets={targets} />
      <p className="container-page mt-6 text-sm text-ink-soft">{COPY.names.sources}</p>
    </>
  )
}
