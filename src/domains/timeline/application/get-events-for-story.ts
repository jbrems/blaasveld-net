import { sortChronologically, type HistoricalEventRepository } from '../domain'

/**
 * Use case: list the events that a story tells about.
 * @param repository - Source of historical events.
 * @param storyId - The story to match.
 */
export const getEventsForStory = async (repository: HistoricalEventRepository, storyId: string) => {
  const events = await repository.findAll()
  return sortChronologically(events.filter(event => event.storyId === storyId))
}
