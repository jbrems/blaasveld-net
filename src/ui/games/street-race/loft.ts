import * as THREE from 'three'

/** A slice of a rounded shape, straight across its length. In metres. */
export type Slice = readonly [z: number, halfWidth: number, bottom: number, top: number]

const POINTS_AROUND = 40
/** Between two slices, for a flowing line. */
const STEPS = 6
/** From 2, an ellipse, up to a box. */
const SQUARENESS = 2.7

/**
 * Pulls a smooth skin over slices, such as the body of a car.
 * @param slices - From front to back.
 */
export function loft(slices: readonly Slice[]) {
  const positions: number[] = []
  const indices: number[] = []
  const flowing = flow(slices)
  for (const [z, halfWidth, bottom, top] of flowing) {
    for (let index = 0; index < POINTS_AROUND; index++) {
      const angle = index / POINTS_AROUND * Math.PI * 2
      positions.push(squared(Math.cos(angle)) * halfWidth, (top + bottom) / 2 + squared(Math.sin(angle)) * (top - bottom) / 2, z)
    }
  }
  for (let slice = 0; slice < flowing.length - 1; slice++) {
    for (let index = 0; index < POINTS_AROUND; index++) {
      const [here, next] = [slice * POINTS_AROUND + index, slice * POINTS_AROUND + (index + 1) % POINTS_AROUND]
      indices.push(here, next, here + POINTS_AROUND, next, next + POINTS_AROUND, here + POINTS_AROUND)
    }
  }
  closeEnds()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry

  function closeEnds() {
    const last = (flowing.length - 1) * POINTS_AROUND
    for (let index = 1; index < POINTS_AROUND - 1; index++) {
      indices.push(0, index + 1, index, last, last + index, last + index + 1)
    }
  }
}

/** The highest line over a shape, to lay stripes on. */
export function topOf(slices: readonly Slice[], x: number) {
  return flow(slices).map(([z, halfWidth, bottom, top]) => {
    const height = (1 - Math.min(1, Math.abs(x) / halfWidth) ** SQUARENESS) ** (1 / SQUARENESS)
    return [z, (top + bottom) / 2 + height * (top - bottom) / 2] as const
  })
}

function flow(slices: readonly Slice[]) {
  const curve = [1, 2, 3].map(part => new THREE.SplineCurve(slices.map(slice => new THREE.Vector2(slice[0], slice[part]))))
  return Array.from({ length: (slices.length - 1) * STEPS + 1 }, (_, index): Slice => {
    const [width, bottom, top] = curve.map(line => line.getPoint(index / ((slices.length - 1) * STEPS)))
    return [width?.x ?? 0, width?.y ?? 0, bottom?.y ?? 0, top?.y ?? 0]
  })
}

function squared(value: number) {
  return Math.sign(value) * Math.abs(value) ** (2 / SQUARENESS)
}
