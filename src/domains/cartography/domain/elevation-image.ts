import type { Bounds } from './reconstruction'

export interface HeightRange {
  readonly lowest: number
  readonly highest: number
}

/**
 * How the colours of an elevation map relate to heights in metres TAW, the Belgian reference level.
 */
export interface ElevationScale {
  /** The ground inside the boundary of Blaasveld. */
  readonly village: HeightRange
  /** The ground in the whole picture, without a few extreme spots that are not ground. */
  readonly area: HeightRange
  /** The height at which the last colour of the ramp is reached. Higher ground keeps that colour. */
  readonly top: number
  /** The colour of ground below 0 m. */
  readonly belowZero: string
  /** Colours spread evenly from 0 m to the top of the scale. */
  readonly ramp: readonly string[]
}

/**
 * A picture of the measured heights of the village and the land around it, laid over the map.
 */
export interface ElevationImage {
  readonly url: string
  readonly attribution: string
  /** The area of the picture, which is also the area all old maps can show. */
  readonly bounds: Bounds
  readonly scale: ElevationScale
}
