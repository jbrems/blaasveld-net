import type { NamedPlace } from './named-place'

/**
 * Port for the notable places.
 */
export interface NamedPlaceRepository {
  findAll(): Promise<readonly NamedPlace[]>
}
