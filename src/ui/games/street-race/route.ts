import * as THREE from 'three'
import type { RaceRoute } from '@/domains/games/domain'

/** How far around the last known place of a car it is looked for, in points of the route. */
const SEARCH_REACH = 14
/** Over how many points of the route a bend is measured. */
const BEND_REACH = 2

export interface RoutePlace {
  position: THREE.Vector3
  /** The way to drive. */
  direction: THREE.Vector3
  /** To the right of the way to drive. */
  aside: THREE.Vector3
  halfWidth: number
  /** One divided by the radius of the bend, in metres: positive to the right. */
  bend: number
}

export interface Checkpoint {
  position: THREE.Vector3
  /** In metres from the start. */
  along: number
  /** In metres. */
  radius: number
  name?: string
}

export interface Route {
  /** The outlines of the unpaved roads, in decimetres. */
  dirtRoads: RaceRoute['dirtRoads']
  /** In metres. */
  length: number
  checkpoints: readonly Checkpoint[]
  /** The middle of the roadway. */
  points: readonly THREE.Vector3[]
  /** @param along - In metres from the start. It may be negative, or further than the finish. */
  at: (along: number) => RoutePlace
  /**
   * Finds where a position is along the route.
   * @param nearby - Where it was a moment ago, so that a shortcut does not count.
   * @returns How far along, on the same count as nearby, and how far to the right of the middle.
   */
  locate: (position: THREE.Vector3, nearby: number) => { along: number, aside: number }
}

export function createRoute({ checkpoints: stops, points: data, dirtRoads }: RaceRoute): Route {
  const points = data.map(([east, north]) => new THREE.Vector3(east, 0, -north))
  const count = points.length
  const length = points.reduce((sum, point, index) => sum + point.distanceTo(pointAt(index + 1)), 0)
  const step = length / count
  const bends = points.map((_, index) => measureBend(index))
  const checkpoints = stops.map(({ point, radius, name }): Checkpoint => ({ position: pointAt(point), along: point * step, radius, name }))
  return { dirtRoads, length, checkpoints, points, at, locate }

  function at(along: number): RoutePlace {
    const index = Math.floor(along / step)
    const share = along / step - index
    const direction = directionAt(index).lerp(directionAt(index + 1), share).normalize()
    return {
      position: pointAt(index).clone().lerp(pointAt(index + 1), share),
      direction,
      aside: toRight(direction),
      halfWidth: THREE.MathUtils.lerp(halfWidthAt(index), halfWidthAt(index + 1), share),
      bend: bends[wrap(index)] ?? 0,
    }
  }

  function locate(position: THREE.Vector3, nearby: number) {
    const middle = Math.round(nearby / step)
    const stretch = new THREE.Line3()
    const nearest = { distance: Infinity, along: nearby, aside: 0 }
    const foot = new THREE.Vector3()
    for (let index = middle - SEARCH_REACH; index < middle + SEARCH_REACH; index++) {
      stretch.set(pointAt(index), pointAt(index + 1))
      const share = stretch.closestPointToPointParameter(position, true)
      const distance = stretch.at(share, foot).distanceTo(position)
      if (distance >= nearest.distance) continue
      const side = position.clone().sub(foot).dot(toRight(stretch.delta(new THREE.Vector3())))
      Object.assign(nearest, { distance, along: (index + share) * step, aside: Math.sign(side) * distance })
    }
    return { along: nearest.along, aside: nearest.aside }
  }

  function wrap(index: number) {
    return THREE.MathUtils.euclideanModulo(index, count)
  }

  function pointAt(index: number) {
    return points[wrap(index)] ?? new THREE.Vector3()
  }

  function halfWidthAt(index: number) {
    return data[wrap(index)]?.[2] ?? 0
  }

  function directionAt(index: number) {
    return pointAt(index + 1).clone().sub(pointAt(index - 1)).normalize()
  }

  function measureBend(index: number) {
    const [before, after] = [directionAt(index - BEND_REACH), directionAt(index + BEND_REACH)]
    const angle = Math.atan2(after.dot(toRight(before)), after.dot(before))
    return angle / (BEND_REACH * 2 * step)
  }
}

/** The horizontal direction to the right of another. */
export function toRight({ x, z }: THREE.Vector3) {
  return new THREE.Vector3(-z, 0, x)
}
