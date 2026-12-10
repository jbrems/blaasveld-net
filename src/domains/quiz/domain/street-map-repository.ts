import type { StreetMap, StreetQuizArea } from './street-map'

/**
 * Port for the maps of the streets of the quiz areas.
 */
export interface StreetMapRepository {
  get(area: StreetQuizArea): Promise<StreetMap>
}
