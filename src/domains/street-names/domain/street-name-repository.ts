import type { StreetName } from './street-name'

/**
 * Port for the explained street names.
 */
export interface StreetNameRepository {
  findAll(): Promise<readonly StreetName[]>
}
