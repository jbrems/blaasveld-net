import Link from 'next/link'
import { eraOfEvent, type HistoricalEvent } from '@/domains/timeline/domain'
import { COPY } from '@/ui/copy'
import { formatYear } from '@/ui/format'

/**
 * Links from a story to the moments on the timeline it covers.
 */
export function StoryEvents({ events }: { events: readonly HistoricalEvent[] }) {
  if (events.length === 0) {
    return null
  }
  return (
    <aside className="mt-12 rounded-2xl bg-moss-light p-6">
      <h2 className="text-xl font-semibold text-moss">{COPY.stories.onTheTimeline}</h2>
      <ul className="mt-3 space-y-2">
        {events.map(event => (
          <li key={event.id}>
            <Link href={`/tijdlijn/${COPY.eras[eraOfEvent(event)].slug}#${event.id}`} className="hover:text-brick hover:underline">
              <span className="font-semibold">{formatYear(event.year)}</span> — {event.title}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  )
}
