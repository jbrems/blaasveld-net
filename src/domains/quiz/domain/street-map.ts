/**
 * The areas the street quiz can be played in: Blaasveld itself, or Groot Blaasveld with the land around it.
 */
export const STREET_QUIZ_AREAS = ['blaasveld', 'groot-blaasveld'] as const

export type StreetQuizArea = typeof STREET_QUIZ_AREAS[number]

/**
 * A WGS84 position as a compact [lat, lng] pair. The street map has thousands of them,
 * so they travel to the browser as tuples rather than as {@link Coordinates} objects.
 */
export type MapPoint = readonly [lat: number, lng: number]

/**
 * An open line of points.
 */
export type Polyline = readonly MapPoint[]

/**
 * A named street, possibly drawn as several pieces.
 */
export interface Street {
  readonly id: string
  readonly name: string
  /** The street inside Blaasveld: the part the player can pick. */
  readonly lines: readonly Polyline[]
  /** The whole street, where it continues beyond the boundary. Shown when the street is highlighted. */
  readonly outline?: readonly Polyline[]
}

/**
 * Everything inside the boundary of a quiz area that the street quiz draws, without any labels.
 */
export interface StreetMap {
  /** The boundary of the area, as a closed ring. */
  readonly boundary: Polyline
  /** The official boundary of Blaasveld, as a closed ring, where the area reaches beyond it. */
  readonly officialBoundary?: Polyline
  /** The streets the player can be asked about. */
  readonly streets: readonly Street[]
  /** Unnamed roads, tracks and cycle paths, drawn for orientation only. */
  readonly paths: readonly Polyline[]
  readonly waterways: readonly Polyline[]
  /** Ponds and lakes, as closed rings. */
  readonly water: readonly Polyline[]
  readonly railways: readonly Polyline[]
  /** Everything around the area, not clipped to the boundary, shown faintly through the mask for orientation. */
  readonly surroundings: Surroundings
}

/**
 * The map around the area. Its streets are unnamed: only the streets inside the boundary are asked.
 */
export interface Surroundings {
  /** The rectangle the surroundings cover, as a closed ring. The map cannot be panned beyond it. */
  readonly extent: Polyline
  readonly roads: readonly Polyline[]
  readonly waterways: readonly Polyline[]
  readonly water: readonly Polyline[]
  readonly railways: readonly Polyline[]
}
