import type { StreetNameRepository } from '../domain'
import { STREET_NAMES } from './street-names.data'

/**
 * Serves the street name explanations that ship with the site.
 */
export const inMemoryStreetNameRepository: StreetNameRepository = {
  findAll: async () => STREET_NAMES,
}
