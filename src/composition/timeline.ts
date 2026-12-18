import { cacheLife } from 'next/cache'
import { getEventsForStory, getTimeline } from '@/domains/timeline/application'
import { inMemoryHistoricalEventRepository } from '@/domains/timeline/infrastructure/in-memory-historical-event-repository'

const repository = inMemoryHistoricalEventRepository

/**
 * The full timeline, cached for as long as the deployment lives.
 */
export const fetchTimeline = async () => {
  'use cache'
  cacheLife('max')
  return getTimeline(repository)
}

/**
 * The events a story is about.
 * @param storyId - The story.
 */
export const fetchEventsForStory = async (storyId: string) => {
  'use cache'
  cacheLife('max')
  return getEventsForStory(repository, storyId)
}
