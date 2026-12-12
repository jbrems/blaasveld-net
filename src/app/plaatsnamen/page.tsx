import type { Metadata } from 'next'
import { fetchMentionTargets } from '@/composition/people'
import { fetchNamedPlaces } from '@/composition/places'
import { fetchStreetMap } from '@/composition/quiz'
import { fetchStreetNames } from '@/composition/street-names'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { PlaceExplorer } from '@/ui/places/place-explorer'

export const metadata: Metadata = {
  title: COPY.places.eyebrow,
  description: COPY.places.description,
  alternates: { canonical: '/plaatsnamen' },
}

/**
 * The notable places of Groot Blaasveld, and where their names come from, on a map.
 */
export default async function PlacesPage() {
  const [streetMap, places, streetNames, targets] = await Promise.all([
    fetchStreetMap('groot-blaasveld'),
    fetchNamedPlaces(),
    fetchStreetNames(),
    fetchMentionTargets(),
  ])
  const streets = streetNames.map(({ streetId, name }) => ({ streetId, name }))
  return (
    <>
      <PageIntro eyebrow={COPY.places.eyebrow} title={COPY.places.title}>
        <p>{COPY.places.lead}</p>
      </PageIntro>
      <PlaceExplorer streetMap={streetMap} places={places} streets={streets} targets={targets} />
      <p className="container-page mt-6 text-sm text-ink-soft">{COPY.places.sources}</p>
    </>
  )
}
