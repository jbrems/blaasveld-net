import { directionOf, type Flight } from './flight-physics'
import type { Ring } from './rings'

/** A ring within this cone in front of the plane is easy to see. In metres, and in radians to either side. */
const VIEW_CONE = { length: 700, halfAngle: 0.4 }

export interface Guide {
  /** The ring that is the most obvious one to fly to. */
  ring: Ring | undefined
  isInView: boolean
}

/**
 * Rings can be flown in any order: this suggests the nearest one in front of the plane, or else the nearest one anywhere.
 */
export function findNextRing(flight: Flight, rings: readonly Ring[]): Guide {
  const nearestFirst = [...rings].sort((a, b) => distanceTo(flight, a) - distanceTo(flight, b))
  const inView = nearestFirst.find(ring => isInView(flight, ring))
  return { ring: inView ?? nearestFirst[0], isInView: inView !== undefined }
}

function isInView(flight: Flight, ring: Ring) {
  if (distanceTo(flight, ring) > VIEW_CONE.length) return false
  return ring.position.clone().sub(flight.position).angleTo(directionOf(flight)) < VIEW_CONE.halfAngle
}

function distanceTo({ position }: Flight, ring: Ring) {
  return position.distanceTo(ring.position)
}
