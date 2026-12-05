/**
 * A WGS84 position on the map.
 */
export interface Coordinates {
  readonly lat: number
  readonly lng: number
}

/**
 * Midpoint between the church square and the old castle domain.
 */
export const VILLAGE_CENTRE: Coordinates = { lat: 51.0545, lng: 4.3810 }
