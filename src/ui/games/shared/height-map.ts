import * as THREE from 'three'

/** Heights are kept in steps of half a metre, so that each fits in a byte. */
const STEPS_PER_METRE = 2

export interface HeightMap {
  /** In metres: zero where nothing was drawn. */
  heightAt: (x: number, z: number) => number
  /** Puts something small in a single cell. */
  raise: (x: number, z: number, height: number) => void
}

/**
 * Draws the height of shapes on a grid, so that looking one up takes no time.
 * @param shapes - The corners of the triangles of every shape, three by three.
 * @param area - What lies outside is left out.
 * @param cell - The size of a cell of the grid, in metres.
 */
export function createHeightMap(shapes: readonly (readonly THREE.Vector3[])[], area: THREE.Box3, cell: number): HeightMap {
  const columns = Math.ceil((area.max.x - area.min.x) / cell) + 1
  const rows = Math.ceil((area.max.z - area.min.z) / cell) + 1
  const heights = new Uint8Array(columns * rows)
  for (const corners of shapes) {
    for (let index = 0; index + 2 < corners.length; index += 3) draw(corners.slice(index, index + 3))
  }
  return { heightAt, raise }

  function heightAt(x: number, z: number) {
    const [column, row] = [toColumn(x), toRow(z)]
    if (column < 0 || column >= columns || row < 0 || row >= rows) return 0
    return (heights[row * columns + column] ?? 0) / STEPS_PER_METRE
  }

  function raise(x: number, z: number, height: number) {
    const [column, row] = [toColumn(x), toRow(z)]
    if (column < 0 || column >= columns || row < 0 || row >= rows) return
    const at = row * columns + column
    heights[at] = Math.max(heights[at] ?? 0, Math.min(255, Math.round(height * STEPS_PER_METRE)))
  }

  function draw([a, b, c]: THREE.Vector3[]) {
    if (!a || !b || !c) return
    const box = new THREE.Box3().setFromPoints([a, b, c])
    if (box.max.x < area.min.x || box.min.x > area.max.x || box.max.z < area.min.z || box.min.z > area.max.z) return
    const flat = new THREE.Triangle(a.clone().setY(0), b.clone().setY(0), c.clone().setY(0))
    const weights = new THREE.Vector3()
    const middle = new THREE.Vector3()
    for (let row = Math.max(0, toRow(box.min.z)); row <= Math.min(rows - 1, toRow(box.max.z)); row++) {
      for (let column = Math.max(0, toColumn(box.min.x)); column <= Math.min(columns - 1, toColumn(box.max.x)); column++) {
        middle.set(area.min.x + column * cell, 0, area.min.z + row * cell)
        if (!flat.getBarycoord(middle, weights) || Math.min(weights.x, weights.y, weights.z) < 0) continue
        raise(middle.x, middle.z, a.y * weights.x + b.y * weights.y + c.y * weights.z)
      }
    }
  }

  function toColumn(x: number) {
    return Math.round((x - area.min.x) / cell)
  }

  function toRow(z: number) {
    return Math.round((z - area.min.z) / cell)
  }
}
