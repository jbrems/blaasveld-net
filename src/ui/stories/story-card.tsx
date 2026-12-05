import Link from 'next/link'
import type { Story } from '@/domains/storytelling/domain'
import { ReadingTime, StoryTags } from './story-meta'

/**
 * A preview of a story, linking to the full text.
 */
export function StoryCard({ story }: { story: Story }) {
  return (
    <article className="group relative flex h-full flex-col parchment-sheet rounded-sm p-6 transition hover:-translate-y-1">
      <StoryTags story={story} />
      <h3 className="mt-4 text-2xl font-semibold group-hover:text-brick">
        <Link href={`/verhalen/${story.slug}`} className="after:absolute after:inset-0">{story.title}</Link>
      </h3>
      <p className="mt-2 flex-1 text-ink-soft">{story.teaser}</p>
      <ReadingTime story={story} />
    </article>
  )
}
