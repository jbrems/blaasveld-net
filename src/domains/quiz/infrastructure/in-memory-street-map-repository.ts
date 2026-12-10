import type { StreetMapRepository } from '../domain'
import { STREET_MAP_DATA } from './street-map.data'

/**
 * Serves the street map that was downloaded from OpenStreetMap by `scripts/fetch-streets.mjs`.
 */
export const inMemoryStreetMapRepository: StreetMapRepository = {
  get: async () => STREET_MAP_DATA,
}
