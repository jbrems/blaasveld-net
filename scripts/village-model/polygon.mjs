import { ShapeUtils, Vector2 } from 'three'

/** Points this close to a cutting line are pushed off it, so every crossing is a clean one. */
const EPSILON = 1e-6

/** Drops the closing point of a ring. */
export function openRing(ring) {
  return ring.slice(0, -1)
}

export function contains(ring, [x, y]) {
  let inside = false
  for (const [[ax, ay], [bx, by]] of edges(ring)) {
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
  }
  return inside
}

export function distanceToRing(ring, [x, y]) {
  let nearest = Infinity
  for (const [[ax, ay], [bx, by]] of edges(ring)) {
    const [dx, dy] = [bx - ax, by - ay]
    const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    nearest = Math.min(nearest, Math.hypot(ax + along * dx - x, ay + along * dy - y))
  }
  return nearest
}

export function area(ring) {
  let doubled = 0
  for (const [[ax, ay], [bx, by]] of edges(ring)) doubled += ax * by - bx * ay
  return Math.abs(doubled) / 2
}

export function edges(ring) {
  return ring.map((point, index) => [point, ring[(index + 1) % ring.length]])
}

/**
 * On which side of a line a point lies, and how far. A line is {nx, ny, offset}, with a normal of length one.
 */
export function side({ nx, ny, offset }, [x, y]) {
  return x * nx + y * ny - offset
}

/**
 * Cuts a simple polygon, which may be concave, along a line.
 * @returns {number[][][]} The pieces on both sides.
 */
export function cut(ring, line) {
  const nodes = []
  const crossings = []
  for (const [from, to] of edges(ring)) {
    const a = pushedOff(side(line, from))
    const b = pushedOff(side(line, to))
    nodes.push({ point: from, positive: a > 0 })
    if (a > 0 === b > 0) continue
    const share = a / (a - b)
    const point = [from[0] + share * (to[0] - from[0]), from[1] + share * (to[1] - from[1])]
    const crossing = { point, leaving: a > 0, along: point[1] * line.nx - point[0] * line.ny }
    nodes.push(crossing)
    crossings.push(crossing)
  }
  if (crossings.length === 0) return [ring]
  // Seen along the line, the polygon lies between the first and second crossing, the third and fourth, and so on.
  crossings.sort((a, b) => a.along - b.along)
  crossings.forEach((crossing, index) => {
    crossing.partner = crossings[index ^ 1]
  })
  return [...collect(nodes, true), ...collect(nodes, false)]
}

/**
 * The outline of two overlapping regions together. Any holes between them are filled.
 */
export function joinRegions(first, second) {
  const rings = [withCrossings(first, second), withCrossings(second, first)]
  // The point furthest west cannot lie inside the other region.
  const start = rings.flat().reduce((westmost, point) => point[0] < westmost[0] ? point : westmost)
  const outline = []
  let ring = rings[0].includes(start) ? 0 : 1
  let index = rings[ring].indexOf(start)
  do {
    const point = rings[ring][index]
    outline.push(point)
    // At a crossing the other outline continues on the outside.
    const other = rings[1 - ring].indexOf(point)
    if (other >= 0) [ring, index] = [1 - ring, other]
    index = (index + 1) % rings[ring].length
  } while (rings[ring][index] !== start && outline.length < rings[0].length + rings[1].length)
  return outline
}

/** The ring, running counterclockwise, with its crossings with the other ring added as shared points. */
function withCrossings(ring, other) {
  return edges(counterClockwise(ring)).flatMap(([from, to]) => {
    const crossings = edges(counterClockwise(other))
      .map(edge => crossingOf([from, to], edge))
      .filter(crossing => crossing !== undefined)
      .sort((a, b) => a.share - b.share)
    return [from, ...crossings.map(({ point }) => point)]
  })
}

const knownCrossings = new Map()

/** Gives the same point, not a copy, whichever of the two edges comes first. */
function crossingOf([a, b], [c, d]) {
  const determinant = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
  if (determinant === 0) return undefined
  const share = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / determinant
  const otherShare = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / determinant
  if (share <= 0 || share >= 1 || otherShare <= 0 || otherShare >= 1) return undefined
  const key = [[a, b].join(), [c, d].join()].sort().join('|')
  const point = knownCrossings.get(key) ?? [a[0] + share * (b[0] - a[0]), a[1] + share * (b[1] - a[1])]
  knownCrossings.set(key, point)
  return { share, point }
}

function counterClockwise(ring) {
  return ShapeUtils.isClockWise(ring.map(([x, y]) => new Vector2(x, y))) ? ring.toReversed() : ring
}

/**
 * Divides a region, which may be concave, into triangles that {@link clipToRegion} can work with.
 */
export function toTriangles(ring, holes = []) {
  const [outline, ...inner] = [ring, ...holes].map(points => points.map(([x, y]) => new Vector2(x, y)))
  const corners = [ring, ...holes].flat()
  return ShapeUtils.triangulateShape(outline, inner).map(triangle => triangle.map(index => corners[index]))
}

/**
 * Keeps the parts of a ring that lie inside a region.
 * @param {number[][]} ring - The ring to clip.
 * @param {number[][][]} triangles - The region, divided into triangles.
 * @returns {number[][][]} The ring itself if it lies inside completely, otherwise its pieces.
 */
export function clipToRegion(ring, triangles) {
  const pieces = triangles.map(triangle => clipToTriangle(ring, triangle)).filter(piece => piece.length >= 3 && area(piece) > 0.05)
  const kept = pieces.reduce((total, piece) => total + area(piece), 0)
  return kept > area(ring) - 0.5 ? [ring] : pieces
}

function clipToTriangle(ring, triangle) {
  const middle = [0, 1].map(axis => (triangle[0][axis] + triangle[1][axis] + triangle[2][axis]) / 3)
  return edges(triangle).reduce((clipped, [from, to]) => {
    if (clipped.length === 0) return clipped
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const [nx, ny] = [(to[1] - from[1]) / length, (from[0] - to[0]) / length]
    const border = { nx, ny, offset: from[0] * nx + from[1] * ny }
    const outward = side(border, middle) < 0 ? border : { nx: -nx, ny: -ny, offset: -border.offset }
    return clipToBorder(clipped, outward)
  }, ring)
}

/** Keeps the part of a ring behind a line (Sutherland-Hodgman). */
function clipToBorder(ring, border) {
  return edges(ring).flatMap(([from, to]) => {
    const a = side(border, from)
    const b = side(border, to)
    const kept = a <= 0 ? [from] : []
    if (a <= 0 === b <= 0) return kept
    const share = a / (a - b)
    return [...kept, [from[0] + share * (to[0] - from[0]), from[1] + share * (to[1] - from[1])]]
  })
}

/** Walks the outline on one side of the cut, jumping to the partner wherever the outline crosses the line. */
function collect(nodes, positive) {
  const pieces = []
  const visited = new Set()
  nodes.forEach((start, startIndex) => {
    if (start.partner || start.positive !== positive || visited.has(start)) return
    const piece = []
    let index = startIndex
    while (!visited.has(nodes[index])) {
      const node = nodes[index]
      piece.push(node.point)
      if (!node.partner) {
        visited.add(node)
        index = (index + 1) % nodes.length
        continue
      }
      piece.push(node.partner.point)
      index = (nodes.indexOf(node.partner) + 1) % nodes.length
      // Two crossings on one edge: the walk immediately leaves this side again.
      if (piece.length > nodes.length * 2) return
    }
    pieces.push(piece)
  })
  return pieces
}

function pushedOff(distance) {
  return Math.abs(distance) < EPSILON ? EPSILON : distance
}
