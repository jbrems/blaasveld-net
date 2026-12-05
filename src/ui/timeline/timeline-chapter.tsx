import type { TimelineChapter as Chapter } from '@/domains/timeline/domain'
import { COPY } from '@/ui/copy'
import { formatRange } from '@/ui/format'
import { TimelineEvent } from './timeline-event'

interface TimelineChapterProps {
  chapter: Chapter
  showHeader?: boolean
}

/**
 * An era with its events on a vertical line.
 */
export function TimelineChapter({ chapter, showHeader = true }: TimelineChapterProps) {
  const { era, events } = chapter
  return (
    <section aria-labelledby={`era-${era.id}`} className="mb-16">
      <header className={showHeader ? 'mb-8' : 'sr-only'}>
        <p className="text-sm font-semibold tracking-wider text-gold uppercase">{formatRange(era.period)}</p>
        <h2 id={`era-${era.id}`} className="mt-1 scroll-mt-28 text-3xl font-semibold sm:text-4xl">{COPY.eras[era.id].name}</h2>
        <p className="mt-1 text-ink-soft">{COPY.eras[era.id].tagline}</p>
      </header>
      <ol className="ml-2 border-l-2 border-gold/30">
        {events.map(event => <TimelineEvent key={event.id} event={event} />)}
      </ol>
    </section>
  )
}
