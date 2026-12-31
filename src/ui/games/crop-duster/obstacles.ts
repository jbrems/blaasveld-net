import * as THREE from 'three'
import type { Building } from '@/domains/village-model/domain'
import { counterClockwise, toTriangles } from '@/ui/village-model/ground-plan'
import { createHeightMap } from '../shared/height-map'
import { directionOf, type Flight, wingOf } from './flight-physics'

const HALF_WINGSPAN = 3.4
/** How far below its middle the plane may touch a roof, in metres: a near miss counts as a miss. */
const FORGIVENESS = 0.4
/** The size of a cell of the roof map, in metres. */
const CELL = 2

/**
 * Tells whether the plane flies into something. Trees do not count: in the narrow streets that would be too hard.
 * @param buildings - The houses, which are solid from the ground up to the roof.
 * @param structures - The church and the bridges, with openings to fly through.
 */
export function createObstacles(buildings: readonly Building[], structures: readonly THREE.Object3D[]) {
  const { heightAt } = createRoofMap(buildings)
  const raycaster = new THREE.Raycaster()

  return { isHit }

  function isHit(from: THREE.Vector3, flight: Flight) {
    const aside = wingOf(flight)
    const step = flight.position.clone().sub(from)
    const nose = directionOf(flight).multiplyScalar(2.5)
    return [-HALF_WINGSPAN, 0, HALF_WINGSPAN].some((offset) => {
      const start = from.clone().addScaledVector(aside, offset)
      const end = start.clone().add(step).add(nose)
      if (heightAt(end.x, end.z) > end.y + FORGIVENESS) return true
      raycaster.set(start, end.clone().sub(start).normalize())
      raycaster.far = start.distanceTo(end)
      return raycaster.intersectObjects([...structures], true).length > 0
    })
  }
}

function createRoofMap(buildings: readonly Building[]) {
  const roofs = buildings.flatMap(({ roofs }) => roofs.map(roof => toTriangles(counterClockwise(roof))))
  return createHeightMap(roofs, new THREE.Box3().setFromPoints(roofs.flat()), CELL)
}
