import type { Story } from '@/domains/storytelling/domain'
import { StoryCard } from './story-card'

/**
 * A responsive grid of story previews.
 */
export function StoryGrid({ stories }: { stories: readonly Story[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {stories.map(story => <li key={story.id}><StoryCard story={story} /></li>)}
    </ul>
  )
}
