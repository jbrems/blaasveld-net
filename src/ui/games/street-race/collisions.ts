import * as THREE from 'three'
import type { VillageModel } from '@/domains/village-model/domain'
import { counterClockwise, toMetres, toTriangles } from '@/ui/village-model/ground-plan'
import { turnBetween } from '../crop-duster/flight-physics'
import { createHeightMap } from '../shared/height-map'
import { type Route, toRight } from './route'
import { aheadOf, type Car, headingOf, type Surface } from './driving'

/** The size of a cell of the maps, in metres. */
const CELL = 1
/** How far around the route the player can drive, in metres. */
const MARGIN = 260
/** Lower things are driven over, in metres. */
const SOLID_FROM = 1
/** Half the size of a car, in metres. */
const CAR = { length: 1.75, width: 0.85 }
const OUTLINE = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]] as const
/** Water that reaches this far to all sides is deep, in metres. */
const DEEP_WITHIN = 3
const AROUND = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const
const BOUNCE = 0.35
/** So far around a hit the walls count, in metres: the corner of a house that sticks out would otherwise stop the car dead. */
const WALL_REACH = 5
/** The part of the speed that is left after a moment of scraping along a wall. */
const SCRAPE = 0.985
/** A car is pushed out of a wall in steps, in metres. */
const PUSH = { step: 0.1, most: 25 }

export interface Streets {
  isRoad: (x: number, z: number) => boolean
  surfaceAt: (x: number, z: number) => Surface
  isSolid: (x: number, z: number) => boolean
  /** Whether a car would sink: a ditch does not count. */
  isDeepWater: (x: number, z: number) => boolean
  /** Whether a place is too far from the village to drive on. */
  isOutside: (x: number, z: number) => boolean
  /**
   * Keeps a car out of the walls.
   * @param before - Where it was a moment ago.
   * @returns How hard it hit something, in metres per second.
   */
  collide: (car: Car, before: THREE.Vector3) => number
}

/**
 * Knows where the roads and the water are, and what is solid: houses, the church and the trunks of trees.
 */
export function createStreets({ roads, water, buildings, trees }: VillageModel, structures: readonly THREE.Object3D[], { points, dirtRoads }: Route): Streets {
  const area = new THREE.Box3().setFromPoints([...points]).expandByScalar(MARGIN)
  const roadways = createHeightMap(roads.map(toFlatShape), area, CELL)
  const dirt = createHeightMap(dirtRoads.map(toFlatShape), area, CELL)
  const pools = createHeightMap(water.map(toFlatShape), area, CELL)
  const roofs = buildings.flatMap(building => building.roofs.map(roof => toTriangles(counterClockwise(roof))))
  const solids = createHeightMap([...roofs, ...structures.flatMap(toShapes)], area, CELL)
  for (const tree of trees) {
    const { x, z } = toMetres(tree)
    if (!isRoad(x, z)) solids.raise(x, z, SOLID_FROM)
  }
  return { isRoad, surfaceAt, isSolid, isDeepWater, isOutside, collide }

  function isRoad(x: number, z: number) {
    return roadways.heightAt(x, z) > 0
  }

  function surfaceAt(x: number, z: number) {
    if (dirt.heightAt(x, z) > 0) return 'dirt'
    return isRoad(x, z) ? 'road' : 'grass'
  }

  function isDeepWater(x: number, z: number) {
    if (isRoad(x, z)) return false
    return AROUND.every(([dx, dz]) => pools.heightAt(x + dx * DEEP_WITHIN, z + dz * DEEP_WITHIN) > 0)
  }

  function isOutside(x: number, z: number) {
    return x < area.min.x || x > area.max.x || z < area.min.z || z > area.max.z
  }

  function isSolid(x: number, z: number) {
    return solids.heightAt(x, z) >= SOLID_FROM
  }

  function collide(car: Car, before: THREE.Vector3) {
    const hits = outlineOf(car).filter(({ x, z }) => isSolid(x, z))
    if (hits.length === 0) return 0
    const away = hits.reduce((sum, hit) => sum.add(awayFromWall(hit)), new THREE.Vector3())
    if (away.length() < 0.01) away.copy(before).sub(car.position)
    away.setY(0).normalize()
    for (let step = 0; step < PUSH.most && outlineOf(car).some(({ x, z }) => isSolid(x, z)); step++) car.position.addScaledVector(away, PUSH.step)
    const impact = -car.velocity.dot(away)
    if (impact <= 0) return 0
    car.velocity.addScaledVector(away, impact * (1 + BOUNCE)).multiplyScalar(SCRAPE)
    // The nose turns along the wall, or the car would drive into it again.
    const isForward = car.velocity.dot(aheadOf(car)) > 1
    if (isForward) car.heading += turnBetween(car.heading, headingOf(car.velocity)) * 0.25
    return impact
  }

  /** Points from the solid cells around a place to the open ones: what is nearer counts for more. */
  function awayFromWall({ x, z }: THREE.Vector3) {
    const away = new THREE.Vector3()
    for (let dx = -WALL_REACH; dx <= WALL_REACH; dx++) {
      for (let dz = -WALL_REACH; dz <= WALL_REACH; dz++) {
        if (isSolid(x + dx * CELL, z + dz * CELL)) away.addScaledVector(new THREE.Vector3(dx, 0, dz), -1 / (dx * dx + dz * dz + 1))
      }
    }
    return away
  }
}

function outlineOf(car: Car) {
  const ahead = aheadOf(car)
  const right = toRight(ahead)
  return OUTLINE.map(([along, aside]) => car.position.clone().addScaledVector(ahead, along * CAR.length).addScaledVector(right, aside * CAR.width))
}

/** Something that lies on the ground, just high enough to show on a map. */
function toFlatShape(outline: Parameters<typeof counterClockwise>[0]) {
  return toTriangles(counterClockwise(outline)).map(corner => corner.setY(1))
}

/** The triangles of everything in a structure, as they stand in the village. */
function toShapes(structure: THREE.Object3D) {
  const shapes: THREE.Vector3[][] = []
  structure.updateMatrixWorld(true)
  structure.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const geometry: THREE.BufferGeometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry
    const position = geometry.getAttribute('position')
    shapes.push(Array.from({ length: position.count }, (_, index) => new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(object.matrixWorld)))
  })
  return shapes
}
