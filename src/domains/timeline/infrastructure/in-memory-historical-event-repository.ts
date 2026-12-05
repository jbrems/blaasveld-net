import type { HistoricalEventRepository } from '../domain'
import { HISTORICAL_EVENTS } from './historical-events.data'

/**
 * Serves the curated events that ship with the site.
 */
export const inMemoryHistoricalEventRepository: HistoricalEventRepository = {
  findAll: async () => HISTORICAL_EVENTS,
}
