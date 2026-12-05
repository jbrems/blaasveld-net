import { cacheLife } from 'next/cache'
import type { EraId } from '@/domains/shared/domain'
import { getEventsForStory, getTimeline, getTimelineChapter } from '@/domains/timeline/application'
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
 * One era of the timeline.
 * @param eraId - The era to fetch.
 */
export const fetchTimelineChapter = async (eraId: EraId) => {
  'use cache'
  cacheLife('max')
  return getTimelineChapter(repository, eraId)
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
