import { buildTimeline, type HistoricalEventRepository } from '../domain'

/**
 * Use case: show the complete timeline, chapter by chapter.
 * @param repository - Source of historical events.
 */
export const getTimeline = async (repository: HistoricalEventRepository) =>
  buildTimeline(await repository.findAll())
