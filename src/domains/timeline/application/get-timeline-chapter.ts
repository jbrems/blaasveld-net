import type { EraId } from '@/domains/shared/domain'
import type { HistoricalEventRepository } from '../domain'
import { getTimeline } from './get-timeline'

/**
 * Use case: show the timeline of a single era.
 * @param repository - Source of historical events.
 * @param eraId - The era to show.
 */
export const getTimelineChapter = async (repository: HistoricalEventRepository, eraId: EraId) => {
  const chapters = await getTimeline(repository)
  return chapters.find(chapter => chapter.era.id === eraId)
}
