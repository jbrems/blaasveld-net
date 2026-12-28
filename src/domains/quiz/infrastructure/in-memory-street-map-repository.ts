import type { StreetMap, StreetMapRepository, StreetQuizArea } from '../domain'
import { STREET_MAPS } from './street-map.data'

/**
 * Serves the street maps that were downloaded from OpenStreetMap by `scripts/fetch-streets.mjs`.
 */
export const inMemoryStreetMapRepository: StreetMapRepository = {
  get: async area => withOfficialBoundary(area),
}

/** The quiz area "blaasveld" is the deelgemeente itself, so its boundary is the official one. */
function withOfficialBoundary(area: StreetQuizArea): StreetMap {
  if (area === 'blaasveld') return STREET_MAPS[area]
  return { ...STREET_MAPS[area], officialBoundary: STREET_MAPS.blaasveld.boundary }
}
