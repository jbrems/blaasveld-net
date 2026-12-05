import { readingMinutes, type Story } from '@/domains/storytelling/domain'
import { EraBadge } from '@/ui/common/era-badge'
import { COPY } from '@/ui/copy'
import { fill, formatYear } from '@/ui/format'
import { StoryKindLabel } from './story-kind-label'

/**
 * Year, era and kind of a story.
 */
export function StoryTags({ story, large = false }: { story: Story, large?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`font-serif font-semibold text-gold ${large ? 'text-xl' : 'text-lg'}`}>{formatYear(story.year)}</span>
      <EraBadge eraId={story.eraId} />
      <StoryKindLabel kind={story.kind} />
    </div>
  )
}

/**
 * How long a story takes to read.
 */
export function ReadingTime({ story }: { story: Story }) {
  return <p className="mt-4 text-sm text-ink-soft">{fill(COPY.stories.readingTime, { minutes: readingMinutes(story) })}</p>
}
