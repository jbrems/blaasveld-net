import type { HistoricalEvent } from './historical-event'

/**
 * Port through which the timeline context reads its events.
 */
export interface HistoricalEventRepository {
  findAll(): Promise<readonly HistoricalEvent[]>
}
