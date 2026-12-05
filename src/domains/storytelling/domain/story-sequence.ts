import { compareYears } from '@/domains/shared/domain'
import type { Story } from './story'

/**
 * The stories before and after a given story, in chronological order.
 */
export interface StoryNeighbours {
  readonly previous?: Story
  readonly next?: Story
}

/**
 * Orders stories chronologically without mutating the input.
 * @param stories - The stories to order.
 */
export const orderStories = (stories: readonly Story[]) => [...stories].sort((a, b) => compareYears(a.year, b.year))

/**
 * Finds the neighbours of a story so readers can continue in time.
 * @param stories - All stories.
 * @param id - The current story.
 */
export const neighboursOf = (stories: readonly Story[], id: string): StoryNeighbours => {
  const ordered = orderStories(stories)
  const index = ordered.findIndex(story => story.id === id)
  return { previous: ordered[index - 1], next: index < 0 ? undefined : ordered[index + 1] }
}
