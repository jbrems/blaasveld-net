import type { Coordinates } from '@/domains/shared/domain'

const METERS_PER_DEGREE_LAT = 111_200
const METERS_PER_DEGREE_LNG = 69_960

/**
 * Shorthand for a coordinate pair.
 * @param lat - Latitude.
 * @param lng - Longitude.
 */
export const at = (lat: number, lng: number): Coordinates => ({ lat, lng })

/**
 * A slightly irregular oval around a centre, to draw dunes, forests and heaths.
 * @param center - The centre.
 * @param northSouthMeters - Radius from north to south.
 * @param eastWestMeters - Radius from east to west.
 * @param seed - Varies the irregularity so shapes don't look identical.
 */
export const blob = (center: Coordinates, northSouthMeters: number, eastWestMeters: number, seed = 1): Coordinates[] =>
  Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2
    const wobble = 1 + 0.12 * Math.sin(angle * 3 + seed) + 0.06 * Math.cos(angle * 5 + seed * 2)
    return at(
      center.lat + Math.sin(angle) * northSouthMeters * wobble / METERS_PER_DEGREE_LAT,
      center.lng + Math.cos(angle) * eastWestMeters * wobble / METERS_PER_DEGREE_LNG,
    )
  })

/**
 * A rectangle around a centre, to draw moats and enclosures.
 * @param center - The centre.
 * @param northSouthMeters - Half the height.
 * @param eastWestMeters - Half the width.
 */
export const rectangle = (center: Coordinates, northSouthMeters: number, eastWestMeters: number): Coordinates[] => {
  const dLat = northSouthMeters / METERS_PER_DEGREE_LAT
  const dLng = eastWestMeters / METERS_PER_DEGREE_LNG
  return [
    at(center.lat + dLat, center.lng - dLng),
    at(center.lat + dLat, center.lng + dLng),
    at(center.lat - dLat, center.lng + dLng),
    at(center.lat - dLat, center.lng - dLng),
  ]
}

/**
 * A few points scattered around a centre, to draw a cluster of houses.
 * @param center - The centre.
 * @param offsets - Offsets in meters as [north, east] pairs.
 */
export const around = (center: Coordinates, offsets: readonly (readonly [number, number])[]): Coordinates[] =>
  offsets.map(([north, east]) => at(center.lat + north / METERS_PER_DEGREE_LAT, center.lng + east / METERS_PER_DEGREE_LNG))
