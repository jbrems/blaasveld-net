import * as THREE from 'three'
import type { FlightCourse } from '@/domains/games/domain'

export interface Ring {
  position: THREE.Vector3
  /** The way to fly through it. */
  direction: THREE.Vector3
  radius: number
}

/** Rings lean less than the course climbs or falls. */
const LEAN = 0.5

/**
 * Hangs the rings of a course in the sky, each facing the way from the previous to the next one.
 */
export function toRings({ start, rings }: FlightCourse): Ring[] {
  const positions = [start, ...rings].map(({ east, north, height }) => new THREE.Vector3(east, height, -north))
  return rings.map(({ radius }, index) => {
    const [previous, position, next] = positions.slice(index, index + 3) as [THREE.Vector3, THREE.Vector3, THREE.Vector3 | undefined]
    const arriving = position.clone().sub(previous).normalize()
    const leaving = next ? next.clone().sub(position).normalize() : arriving
    const direction = arriving.clone().add(leaving)
    direction.y *= LEAN
    return { position, direction: direction.normalize(), radius }
  })
}

/** Whether a step crosses the surface within the ring, from either side. */
export function isThroughRing(from: THREE.Vector3, to: THREE.Vector3, { position, direction, radius }: Ring) {
  const before = from.clone().sub(position).dot(direction)
  const after = to.clone().sub(position).dot(direction)
  if (before === after || before * after > 0) return false
  return from.clone().lerp(to, before / (before - after)).distanceTo(position) <= radius
}
