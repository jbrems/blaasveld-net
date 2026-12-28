/**
 * A position relative to the Sint-Amanduskerk, in decimetres: whole numbers keep the model small.
 */
export type GroundPoint = readonly [east: number, north: number]

/**
 * A position with its height above the ground, in decimetres.
 */
export type RoofPoint = readonly [east: number, north: number, height: number]

export interface Building {
  /** The identifier of the building in the GRB. */
  readonly id: number
  readonly kind: 'house' | 'outbuilding'
  /** The colour of the roof on the orthophoto, as a hexadecimal number. */
  readonly colour: number
  /** The height was not measured but guessed: the building is newer than the measurements, or hidden under a tree. */
  readonly estimated?: boolean
  /** The parts of the roof. Each covers its own piece of the building, with walls down to the ground. */
  readonly roofs: readonly (readonly RoofPoint[])[]
}

/**
 * Groot Blaasveld and Hazewinkel in three dimensions, on level ground. The church is not among the buildings.
 */
export interface VillageModel {
  /** The edge of the model: the boundary of Groot Blaasveld, widened to hold all of Hazewinkel and the canal. */
  readonly boundary: readonly GroundPoint[]
  /** The boundary of the deelgemeente. */
  readonly officialBoundary: readonly GroundPoint[]
  readonly buildings: readonly Building[]
  readonly roads: readonly (readonly GroundPoint[])[]
  /** Foot and cycle paths, and unpaved tracks. */
  readonly paths: readonly (readonly GroundPoint[])[]
  readonly water: readonly (readonly GroundPoint[])[]
  readonly railways: readonly (readonly GroundPoint[])[]
  /** The tops of the trees. */
  readonly trees: readonly RoofPoint[]
}
