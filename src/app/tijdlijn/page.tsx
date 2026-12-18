import type { Metadata } from 'next'
import { fetchTimeline } from '@/composition/timeline'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { TimelineEvent } from '@/ui/timeline/timeline-event'
import { RoadMapFigure } from '../../ui/timeline/road-map/road-map-figure'

export const metadata: Metadata = {
  title: COPY.timeline.eyebrow,
  description: COPY.timeline.description,
  alternates: { canonical: '/tijdlijn' },
}

/**
 * The complete timeline, every event on a single vertical line.
 */
export default async function TimelinePage() {
  const events = await fetchTimeline()
  return (
    <>
      <PageIntro eyebrow={COPY.timeline.eyebrow} title={COPY.timeline.title}>
        <p>{COPY.timeline.lead}</p>
      </PageIntro>
      <RoadMapFigure />
      <div className="container-page">
        <ol className="mb-16 ml-2 border-l-2 border-gold/30">
          {events.map(event => <TimelineEvent key={event.id} event={event} />)}
        </ol>
      </div>
    </>
  )
}
