import * as THREE from 'three'
import { type Flight, type FlightControls, headingTowards, MAX_PITCH, NO_CONTROLS, turnBetween } from './flight-physics'
import type { Ring } from './rings'

/** How far in front of a ring the autopilot gets in line with it, relative to its distance. */
const APPROACH = 0.4

/**
 * Steers the way a player would to fly through a ring, for the demonstration behind the start screen.
 */
export function steerThrough(flight: Flight, ring: Ring): FlightControls {
  const distance = flight.position.distanceTo(ring.position)
  return steerTowards(flight, ring.position.clone().addScaledVector(ring.direction, -distance * APPROACH))
}

export function steerTowards({ position, heading }: Flight, target: THREE.Vector3): FlightControls {
  const { clamp } = THREE.MathUtils
  const distance = Math.hypot(target.x - position.x, target.z - position.z)
  return {
    ...NO_CONTROLS,
    turn: clamp(turnBetween(heading, headingTowards(position, target)) * 2.5, -1, 1),
    climb: clamp(Math.atan2(target.y - position.y, distance) / MAX_PITCH, -1, 1),
  }
}
