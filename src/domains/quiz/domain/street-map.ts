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
  readonly lines: readonly Polyline[]
}

/**
 * Everything inside the boundary of Blaasveld that the street quiz draws, without any labels.
 */
export interface StreetMap {
  /** The boundary of the deelgemeente, as a closed ring. */
  readonly boundary: Polyline
  /** The streets the player can be asked about. */
  readonly streets: readonly Street[]
  /** Unnamed roads, tracks and cycle paths, drawn for orientation only. */
  readonly paths: readonly Polyline[]
  readonly waterways: readonly Polyline[]
  /** Ponds and lakes, as closed rings. */
  readonly water: readonly Polyline[]
  readonly railways: readonly Polyline[]
  /** Everything around Blaasveld, not clipped to the boundary, shown faintly through the mask for orientation. */
  readonly surroundings: Surroundings
}

/**
 * The map around Blaasveld. Its streets are unnamed: only the streets inside the boundary are asked.
 */
export interface Surroundings {
  /** The rectangle the surroundings cover, as a closed ring. The map cannot be panned beyond it. */
  readonly extent: Polyline
  readonly roads: readonly Polyline[]
  readonly waterways: readonly Polyline[]
  readonly water: readonly Polyline[]
  readonly railways: readonly Polyline[]
}
