import type { HistoricalMap } from './historical-map'
import type { Landmark } from './landmark'

/**
 * Port for the catalogue of historical maps.
 */
export interface HistoricalMapRepository {
  findAll(): Promise<readonly HistoricalMap[]>
  findBySlug(slug: string): Promise<HistoricalMap | undefined>
}

/**
 * Port for the landmarks of the village.
 */
export interface LandmarkRepository {
  findAll(): Promise<readonly Landmark[]>
}
