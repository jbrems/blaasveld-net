import type { Story } from '@/domains/storytelling/domain'
import { ReadingTime, StoryTags } from './story-meta'

/**
 * The title block of a story.
 */
export function StoryHeader({ story }: { story: Story }) {
  return (
    <header className="pb-8">
      <StoryTags story={story} large />
      <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">{story.title}</h1>
      <p className="mt-4 text-xl text-ink-soft">{story.teaser}</p>
      <ReadingTime story={story} />
    </header>
  )
}
