import * as THREE from 'three'
import type { GroundPoint } from '@/domains/village-model/domain'
import { toMetres } from '@/ui/village-model/ground-plan'
import { steerTowards } from './autopilot'
import { attitude, type Flight, type FlightControls, headingTowards } from './flight-physics'

/** How far from the edge of the village model, in metres, the plane is steered back: gently at first, then firmly. */
const TURNS_BACK_FROM = 650
const TURNED_BACK_AT = 1100
/** How fast a plane that flies freely is steered back, in radians per second. */
const WAY_BACK_RATE = 1.6

export interface VillageLimits {
  /** How firmly the plane is steered back: 0 is not at all, 1 leaves nothing to the player. */
  pullAt: (position: THREE.Vector3) => number
  /**
   * Mixes what the player steers with the way back to the village.
   * @returns What is left of the controls.
   */
  keepClose: (flight: Flight, controls: FlightControls, seconds: number) => FlightControls
}

/**
 * Leaves room for wide turns outside the village, but brings the plane back when it goes too far.
 */
export function createVillageLimits(boundary: readonly GroundPoint[]): VillageLimits {
  const corners = boundary.map(point => toMetres(point))
  const middle = new THREE.Box3().setFromPoints(corners).getCenter(new THREE.Vector3())
  const edges = corners.map((corner, index) => new THREE.Line3(corner, corners[(index + 1) % corners.length]))

  return { pullAt, keepClose }

  function pullAt(position: THREE.Vector3) {
    const onGround = position.clone().setY(0)
    if (isInside(onGround)) return 0
    const nearest = new THREE.Vector3()
    const distance = Math.min(...edges.map(edge => edge.closestPointToPoint(onGround, true, nearest).distanceTo(onGround)))
    return THREE.MathUtils.smoothstep(distance, TURNS_BACK_FROM, TURNED_BACK_AT)
  }

  function keepClose(flight: Flight, controls: FlightControls, seconds: number) {
    const pull = pullAt(flight.position)
    if (pull === 0) return controls
    if (controls.isFree) {
      // In a looping or upside down, left and right mean nothing: the whole plane is turned.
      const wayBack = attitude(headingTowards(flight.position, middle), 0, 0)
      flight.orientation.rotateTowards(wayBack, pull * WAY_BACK_RATE * seconds)
      return { ...controls, turn: controls.turn * (1 - pull), climb: controls.climb * (1 - pull) }
    }
    const wayBack = steerTowards(flight, middle)
    return { ...controls, turn: THREE.MathUtils.lerp(controls.turn, wayBack.turn, pull) }
  }

  function isInside({ x, z }: THREE.Vector3) {
    const crossings = edges.filter(({ start, end }) =>
      (start.z > z) !== (end.z > z) && x < start.x + (z - start.z) / (end.z - start.z) * (end.x - start.x))
    return crossings.length % 2 === 1
  }
}
