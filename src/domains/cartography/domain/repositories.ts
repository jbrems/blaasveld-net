import type { HistoricalMap } from './historical-map'

/**
 * Port for the catalogue of historical maps.
 */
export interface HistoricalMapRepository {
  findAll(): Promise<readonly HistoricalMap[]>
  findBySlug(slug: string): Promise<HistoricalMap | undefined>
}
