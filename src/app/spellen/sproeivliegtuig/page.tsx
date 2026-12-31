import type { Metadata } from 'next'
import { fetchFlightCourse } from '@/composition/games'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { CropDusterGame } from '@/ui/games/crop-duster/crop-duster-game'

const TEXTS = COPY.games.cropDuster

export const metadata: Metadata = {
  title: TEXTS.title,
  description: TEXTS.description,
  alternates: { canonical: '/spellen/sproeivliegtuig' },
}

/**
 * The crop duster game: fly through rings over and between the houses of Blaasveld.
 */
export default async function CropDusterPage() {
  const course = await fetchFlightCourse()
  return (
    <>
      <PageIntro eyebrow={COPY.games.eyebrow} title={TEXTS.title}>
        <p>{TEXTS.lead}</p>
      </PageIntro>
      <CropDusterGame course={course} />
      <p className="container-page mt-6 text-sm text-ink-soft">{COPY.games.common.sources}</p>
    </>
  )
}
