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

/** Clips a ring to the square of the given half size around the origin (Sutherland-Hodgman). */
export function clipToSquare(ring, halfSize) {
  const borders = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([nx, ny]) => ({ nx, ny, offset: halfSize }))
  return borders.reduce((clipped, border) => clipped.length === 0 ? clipped : clipToBorder(clipped, border), ring)
}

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
