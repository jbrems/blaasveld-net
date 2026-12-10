import type { StreetMapRepository } from '../domain'
import { STREET_MAPS } from './street-map.data'

/**
 * Serves the street maps that were downloaded from OpenStreetMap by `scripts/fetch-streets.mjs`.
 */
export const inMemoryStreetMapRepository: StreetMapRepository = {
  get: async area => STREET_MAPS[area],
}
