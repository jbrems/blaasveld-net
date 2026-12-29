import type { HistoricalMapRepository } from '../domain'
import { HISTORICAL_MAPS } from './historical-maps.data'

/**
 * Serves the catalogue of maps that ships with the site.
 */
export const inMemoryHistoricalMapRepository: HistoricalMapRepository = {
  findAll: async () => HISTORICAL_MAPS,
  findBySlug: async slug => HISTORICAL_MAPS.find(map => map.slug === slug),
}
