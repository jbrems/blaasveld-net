import type { Bounds } from '@/domains/cartography/domain'
import type { Coordinates } from '@/domains/shared/domain'

const METERS_PER_DEGREE_LAT = 111_200
const METERS_PER_DEGREE_LNG = 69_960

export const MAP_WIDTH = 1000

/**
 * Maps real-world coordinates onto the drawing surface of a reconstruction.
 */
export interface Projection {
  readonly width: number
  readonly height: number
  readonly unitsPerMeter: number
  readonly x: (lng: number) => number
  readonly y: (lat: number) => number
}

const widthInMeters = (bounds: Bounds) => (bounds.east - bounds.west) * METERS_PER_DEGREE_LNG

const heightInMeters = (bounds: Bounds) => (bounds.north - bounds.south) * METERS_PER_DEGREE_LAT

/**
 * Creates an equirectangular projection, accurate enough for an area of a few kilometres.
 * @param bounds - The area the drawing covers.
 */
export const createProjection = (bounds: Bounds): Projection => {
  const unitsPerMeter = MAP_WIDTH / widthInMeters(bounds)
  const height = heightInMeters(bounds) * unitsPerMeter
  return {
    width: MAP_WIDTH,
    height,
    unitsPerMeter,
    x: lng => (lng - bounds.west) / (bounds.east - bounds.west) * MAP_WIDTH,
    y: lat => (bounds.north - lat) / (bounds.north - bounds.south) * height,
  }
}

/**
 * Formats a list of coordinates as SVG points.
 * @param projection - The projection.
 * @param points - The coordinates.
 */
export const toSvgPoints = (projection: Projection, points: readonly Coordinates[]) =>
  points.map(point => `${projection.x(point.lng).toFixed(1)},${projection.y(point.lat).toFixed(1)}`).join(' ')
