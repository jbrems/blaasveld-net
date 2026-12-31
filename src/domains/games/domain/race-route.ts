/**
 * The route of the street race: a closed line over the roads, that starts and ends at the same place.
 */
export interface RaceRoute {
  /** In the order in which they have to be driven through. The last one is the finish. */
  readonly checkpoints: readonly RaceCheckpoint[]
  /** The unpaved roads on the route: their outlines, in decimetres from the Sint-Amanduskerk. */
  readonly dirtRoads: readonly (readonly (readonly [east: number, north: number])[])[]
  /** At regular distances, in metres from the Sint-Amanduskerk, with how far the roadway reaches to either side. */
  readonly points: readonly (readonly [east: number, north: number, halfWidth: number])[]
}

export interface RaceCheckpoint {
  /** The number of the point of the route where it lies. */
  readonly point: number
  /** In metres, so that it fits between the buildings. */
  readonly radius: number
  /** The place where it is, if that is worth a mention. */
  readonly name?: string
}
