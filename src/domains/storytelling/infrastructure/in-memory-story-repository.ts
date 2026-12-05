import type { StoryRepository } from '../domain'
import { STORIES } from './stories.data'

/**
 * Serves the stories that ship with the site.
 */
export const inMemoryStoryRepository: StoryRepository = {
  findAll: async () => STORIES,
  findBySlug: async slug => STORIES.find(story => story.slug === slug),
  findById: async id => STORIES.find(story => story.id === id),
}
