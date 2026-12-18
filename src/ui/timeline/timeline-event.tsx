import type { HistoricalEvent } from '@/domains/timeline/domain'
import { SourceLinks } from '@/ui/common/source-links'
import { formatYear } from '@/ui/format'
import { LinkedText } from '@/ui/people/linked-text'
import { EventIllustration } from './event-illustration/event-illustration'
import { EventMap } from './event-map/event-map'
import { StoryLink } from './story-link'
import { ThemeTags } from './theme-tags'

/**
 * One moment on the timeline, with an illustration or, where the place is known, a mini map.
 */
export function TimelineEvent({ event }: { event: HistoricalEvent }) {
  return (
    <li id={event.id} className="relative scroll-mt-28 pb-12 pl-8 last:pb-0">
      <span aria-hidden className="absolute top-2 left-[-7px] size-3.5 rounded-full border-2 border-parchment bg-brick ring-2 ring-brick/30" />
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="max-w-2xl">
          <p className="font-serif text-2xl font-semibold text-gold">{formatYear(event.year)}</p>
          <h3 className="mt-1 text-xl font-semibold">{event.title}</h3>
          <p className="mt-2 text-ink-soft"><LinkedText text={event.summary} /></p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <ThemeTags themes={event.themes} />
            {event.storyId && <StoryLink storyId={event.storyId} />}
          </div>
          <SourceLinks sources={event.sources} className="mt-3" />
        </div>
        <EventVisual event={event} />
      </div>
    </li>
  )
}

/**
 * An illustration takes the place of the map: a coat of arms says more than the spot where it was carried.
 */
function EventVisual({ event }: { event: HistoricalEvent }) {
  if (event.illustration) {
    return <EventIllustration illustration={event.illustration} />
  }
  if (!event.place) {
    return null
  }
  return <EventMap eventId={event.id} year={event.year.value} place={event.place} />
}
