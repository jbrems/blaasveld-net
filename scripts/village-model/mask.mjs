import { contains, toTriangles } from './polygon.mjs'

/**
 * Marks the raster cells that a set of areas covers.
 * @param {{ west: number, north: number, width: number, height: number }} grid - A raster with cells of one metre.
 * @param {number[][][]} areas - The rings of the areas.
 * @param {number} margin - How many metres around the areas are marked as well.
 */
export function createMask({ west, north, width, height }, areas, margin) {
  const covered = new Uint8Array(width * height)
  for (const triangle of areas.flatMap(area => toTriangles(area))) markTriangle(triangle)
  const marked = margin > 0 ? widen() : covered
  return { has }

  function has([x, y]) {
    const column = Math.floor(x - west)
    const row = Math.floor(north - y)
    return column >= 0 && column < width && row >= 0 && row < height && marked[row * width + column] === 1
  }

  function markTriangle(triangle) {
    const columns = triangle.map(([x]) => x - west)
    const rows = triangle.map(([, y]) => north - y)
    for (let row = Math.max(0, Math.floor(Math.min(...rows))); row <= Math.min(height - 1, Math.max(...rows)); row++) {
      for (let column = Math.max(0, Math.floor(Math.min(...columns))); column <= Math.min(width - 1, Math.max(...columns)); column++) {
        if (contains(triangle, [west + column + 0.5, north - row - 0.5])) covered[row * width + column] = 1
      }
    }
  }

  function widen() {
    const result = new Uint8Array(width * height)
    const reach = Math.ceil(margin)
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        if (covered[row * width + column] === 1) markAround(result, column, row, reach)
      }
    }
    return result
  }

  function markAround(result, column, row, reach) {
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const [x, y] = [column + dx, row + dy]
        if (x < 0 || x >= width || y < 0 || y >= height || Math.hypot(dx, dy) > margin) continue
        result[y * width + x] = 1
      }
    }
  }
}
