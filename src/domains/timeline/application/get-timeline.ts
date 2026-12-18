import { sortChronologically, type HistoricalEventRepository } from '../domain'

/**
 * Use case: show the complete timeline, every event in chronological order.
 * @param repository - Source of historical events.
 */
export const getTimeline = async (repository: HistoricalEventRepository) =>
  sortChronologically(await repository.findAll())
