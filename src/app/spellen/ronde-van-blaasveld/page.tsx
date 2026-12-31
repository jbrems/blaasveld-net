import type { Metadata } from 'next'
import { fetchRaceRoute } from '@/composition/games'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { StreetRaceGame } from '@/ui/games/street-race/street-race-game'

const TEXTS = COPY.games.streetRace

export const metadata: Metadata = {
  title: TEXTS.title,
  description: TEXTS.description,
  alternates: { canonical: '/spellen/ronde-van-blaasveld' },
}

/**
 * The street race: from the church over the streets of Blaasveld and back, against the clock.
 */
export default async function StreetRacePage() {
  const route = await fetchRaceRoute()
  return (
    <>
      <PageIntro eyebrow={COPY.games.eyebrow} title={TEXTS.title}>
        <p>{TEXTS.lead}</p>
      </PageIntro>
      <StreetRaceGame route={route} />
      <p className="container-page mt-6 text-sm text-ink-soft">{COPY.games.common.sources}</p>
    </>
  )
}
