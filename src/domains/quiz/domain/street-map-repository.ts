import type { StreetMap } from './street-map'

/**
 * Port for the map of the streets of Blaasveld.
 */
export interface StreetMapRepository {
  get(): Promise<StreetMap>
}
