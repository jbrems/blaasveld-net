import type { Metadata } from 'next'
import { fetchTimeline } from '@/composition/timeline'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { TimelineChapter } from '@/ui/timeline/timeline-chapter'
import { TimelineLayout } from '@/ui/timeline/timeline-layout'
import { RoadMapFigure } from '../../ui/timeline/road-map/road-map-figure'

export const metadata: Metadata = {
  title: COPY.timeline.eyebrow,
  description: COPY.timeline.description,
  alternates: { canonical: '/tijdlijn' },
}

/**
 * The complete timeline.
 */
export default async function TimelinePage() {
  const chapters = await fetchTimeline()
  return (
    <>
      <PageIntro eyebrow={COPY.timeline.eyebrow} title={COPY.timeline.title}>
        <p>{COPY.timeline.lead}</p>
      </PageIntro>
      <RoadMapFigure />
      <TimelineLayout>
        {chapters.map(chapter => <TimelineChapter key={chapter.era.id} chapter={chapter} />)}
      </TimelineLayout>
    </>
  )
}
