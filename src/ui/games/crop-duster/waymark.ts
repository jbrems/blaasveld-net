import * as THREE from 'three'
import { createPointer } from '../shared/pointer'
import type { Flight } from './flight-physics'
import type { Ring } from './rings'

const HEIGHT_ABOVE_PLANE = 6.5

/**
 * An arrow above the plane that points straight at a ring when there is none in view, also up or down.
 */
export function createWaymark() {
  const { object, pointTo } = createPointer()
  return { object, update }

  /** Without a flight or a ring to go to, the arrow is hidden. */
  function update(camera: THREE.Camera, flight: Flight | undefined, ring: Ring | undefined) {
    object.visible = flight !== undefined && ring !== undefined
    if (!flight || !ring) return
    // Above the plane as the player sees it, also upside down.
    object.position.set(0, HEIGHT_ABOVE_PLANE, 0).applyQuaternion(camera.quaternion).add(flight.position)
    // Seen from the plane: from the arrow itself a ring nearby would seem too low.
    pointTo(ring.position.clone().sub(flight.position).normalize(), camera)
  }
}
