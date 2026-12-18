import { readingMinutes, type Story } from '@/domains/storytelling/domain'
import { COPY } from '@/ui/copy'
import { fill, formatYear } from '@/ui/format'
import { StoryKindLabel } from './story-kind-label'

/**
 * Year and kind of a story.
 */
export function StoryTags({ story, large = false }: { story: Story, large?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`font-serif font-semibold text-gold ${large ? 'text-xl' : 'text-lg'}`}>{formatYear(story.year)}</span>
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
