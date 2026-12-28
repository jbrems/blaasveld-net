import * as THREE from 'three'
import type { GroundPoint, RoofPoint } from '@/domains/village-model/domain'

/**
 * Turns a point of the model into a position in the scene.
 */
export function toMetres([east, north, height = 0]: GroundPoint | RoofPoint) {
  return new THREE.Vector3(east / 10, (height ?? 0) / 10, -north / 10)
}

/**
 * Divides the surface within an outline into triangles.
 * @returns The corners of the triangles, three by three.
 */
export function toTriangles(ring: readonly (GroundPoint | RoofPoint)[]) {
  const outline = ring.map(([east, north]) => new THREE.Vector2(east, north))
  const corners = ring.map(toMetres)
  return THREE.ShapeUtils.triangulateShape(outline, []).flat().flatMap(index => corners[index]?.clone() ?? [])
}

/** In decimetres. */
const TILE_SIZE = 4000

/**
 * Groups things that stand near each other, so that the graphics card can skip the groups that are out of view.
 */
export function groupByTile<Item>(items: readonly Item[], positionOf: (item: Item) => GroundPoint | RoofPoint | undefined) {
  const tiles = Map.groupBy(items, (item) => {
    const [east, north] = positionOf(item) ?? [0, 0]
    return `${Math.floor(east / TILE_SIZE)},${Math.floor(north / TILE_SIZE)}`
  })
  return [...tiles.values()]
}

/**
 * Orders an outline so that its surface faces up and its walls face outward.
 */
export function counterClockwise<Point extends GroundPoint | RoofPoint>(ring: readonly Point[]) {
  const outline = ring.map(([east, north]) => new THREE.Vector2(east, north))
  return THREE.ShapeUtils.isClockWise(outline) ? ring.toReversed() : ring
}
