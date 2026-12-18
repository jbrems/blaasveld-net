import type { Story } from '@/domains/storytelling/domain'
import { StoryCard } from './story-card'

/**
 * A responsive grid of story previews.
 * With `twoColumnExtra`, the last story only shows in the two-column layout, to fill its second row.
 */
export function StoryGrid({ stories, twoColumnExtra = false }: { stories: readonly Story[], twoColumnExtra?: boolean }) {
  const lastIndex = stories.length - 1
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map((story, index) => (
        <li key={story.id} className={twoColumnExtra && index === lastIndex ? 'hidden sm:block lg:hidden' : undefined}>
          <StoryCard story={story} />
        </li>
      ))}
    </ul>
  )
}
