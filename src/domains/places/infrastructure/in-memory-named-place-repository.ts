import type { NamedPlaceRepository } from '../domain'
import { NAMED_PLACES } from './named-places.data'

/**
 * Serves the place descriptions that ship with the site.
 */
export const inMemoryNamedPlaceRepository: NamedPlaceRepository = {
  findAll: async () => NAMED_PLACES,
}
