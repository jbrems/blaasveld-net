import { area, cut, edges, side } from './polygon.mjs'

const MAX_DEPTH = 6
const MIN_SAMPLES = 6
const MIN_PART_AREA = 3
/** Extra roof parts must explain the measurements this much better (metres, summed over the samples). */
const COST_OF_A_PART = 5
/** One tree branch or chimney may not dominate the fit. */
const MAX_RESIDUAL = 2
const OFFSET_STEP = 0.5
/** Below this slope a roof is taken to be flat. */
const MIN_SLOPE = 0.12
/** Steeper than this is a wall seen from above, not a roof. */
const MAX_SLOPE = 2.2
/** How far a cut may move to lie exactly on the ridge where both roof planes meet. */
const MAX_RIDGE_SHIFT = 1
const MIN_WALL_HEIGHT = 1.8
/** Corners of neighbouring roof parts that differ less than this are joined. */
const MAX_WELD_GAP = 0.8

/**
 * Divides a building into parts with a flat or sloping roof each, by cutting its outline along straight lines for as
 * long as that brings the roof clearly closer to the measured heights.
 * @param {number[][]} ring - The outline.
 * @param {number[][]} samples - Measured [x, y, height] points on the roof.
 * @returns {number[][][]} For every part its outline with the height of the roof at each corner.
 */
export function fitRoof(ring, samples) {
  const parts = divide({ ring, ...fitPlane(samples), samples }, cutDirections(ring), MAX_DEPTH)
  return weld(parts.map(toCorners))
}

function divide(part, directions, depth) {
  if (depth === 0 || part.samples.length < MIN_SAMPLES * 2) return [part]
  const best = bestCut(part, directions)
  if (!best) return [part]

  const pieces = cut(part.ring, ridgeLine(best) ?? best.line).filter(ring => area(ring) > 0.05)
  if (pieces.length < 2 || pieces.some(ring => area(ring) < MIN_PART_AREA)) return [part]
  return pieces.flatMap((ring) => {
    const positive = side(best.line, middleOf(ring)) > 0
    const { samples, plane, cost } = positive ? best.positive : best.negative
    return divide({ ring, samples, plane, cost }, directions, depth - 1)
  })
}

function bestCut(part, directions) {
  let best
  let lowestCost = part.cost - COST_OF_A_PART
  for (const [nx, ny] of directions) {
    const offsets = part.ring.map(point => side({ nx, ny, offset: 0 }, point))
    for (let offset = Math.min(...offsets) + 1; offset < Math.max(...offsets) - 0.9; offset += OFFSET_STEP) {
      const line = { nx, ny, offset }
      const above = part.samples.filter(sample => side(line, sample) > 0)
      const below = part.samples.filter(sample => side(line, sample) <= 0)
      if (above.length < MIN_SAMPLES || below.length < MIN_SAMPLES) continue
      const positive = { samples: above, ...fitPlane(above) }
      const negative = { samples: below, ...fitPlane(below) }
      const cost = positive.cost + negative.cost
      if (cost >= lowestCost) continue
      lowestCost = cost
      best = { line, positive, negative }
    }
  }
  return best
}

/** The line where the planes on both sides of a cut meet, if that is practically where the cut is. */
function ridgeLine({ line, positive, negative }) {
  const [a1, b1, c1] = positive.plane
  const [a2, b2, c2] = negative.plane
  const length = Math.hypot(a1 - a2, b1 - b2)
  if (length < 0.2) return undefined
  const sign = Math.sign((a1 - a2) * line.nx + (b1 - b2) * line.ny) || 1
  const ridge = { nx: sign * (a1 - a2) / length, ny: sign * (b1 - b2) / length, offset: sign * (c2 - c1) / length }
  if (ridge.nx * line.nx + ridge.ny * line.ny < 0.97) return undefined
  const middle = middleOf([...positive.samples, ...negative.samples])
  return Math.abs(side(ridge, middle) - side(line, middle)) < MAX_RIDGE_SHIFT ? ridge : undefined
}

/** The directions of the longest walls, their perpendiculars, and the diagonals that hipped roofs need. */
function cutDirections(ring) {
  const byAngle = new Map()
  for (const [[ax, ay], [bx, by]] of edges(ring)) {
    const degrees = Math.round(Math.atan2(by - ay, bx - ax) * 180 / Math.PI / 5) * 5
    const angle = ((degrees % 90) + 90) % 90
    const known = byAngle.get(angle) ?? { length: 0, longest: 0, exact: 0 }
    const length = Math.hypot(bx - ax, by - ay)
    if (length > known.longest) Object.assign(known, { longest: length, exact: Math.atan2(by - ay, bx - ax) })
    known.length += length
    byAngle.set(angle, known)
  }
  const [main, second] = [...byAngle.values()].sort((a, b) => b.length - a.length)
  const angles = [0, 90, 45, 135].map(turn => main.exact + turn * Math.PI / 180)
  if (second && second.length > main.length * 0.35) angles.push(second.exact, second.exact + Math.PI / 2)
  return angles.map(angle => [Math.cos(angle), Math.sin(angle)])
}

/** Fits height = a·x + b·y + c, giving outliers little weight. */
function fitPlane(samples) {
  const [mx, my] = middleOf(samples)
  const flat = [0, 0, samples.map(sample => sample[2]).toSorted((a, b) => a - b)[samples.length >> 1]]
  let plane = flat
  for (let round = 0; round < 4; round++) {
    plane = leastSquares(samples, plane, mx, my) ?? plane
  }
  const slope = Math.hypot(plane[0], plane[1])
  const chosen = slope < MIN_SLOPE || slope > MAX_SLOPE ? flat : [plane[0], plane[1], plane[2] - plane[0] * mx - plane[1] * my]
  const cost = samples.reduce((total, sample) => total + Math.min(MAX_RESIDUAL, Math.abs(heightAt(chosen, sample) - sample[2])), 0)
  return { plane: chosen, cost }
}

/** One round of weighted least squares around the middle of the samples. */
function leastSquares(samples, previous, mx, my) {
  let [xx, xy, yy, x1, y1, n, xz, yz, z1] = [0, 0, 0, 0, 0, 0, 0, 0, 0]
  for (const [sx, sy, z] of samples) {
    const x = sx - mx
    const y = sy - my
    const weight = 1 / Math.max(0.15, Math.abs(previous[0] * x + previous[1] * y + previous[2] - z))
    xx += weight * x * x
    xy += weight * x * y
    yy += weight * y * y
    x1 += weight * x
    y1 += weight * y
    n += weight
    xz += weight * x * z
    yz += weight * y * z
    z1 += weight * z
  }
  const determinant = determinant3(xx, xy, x1, xy, yy, y1, x1, y1, n)
  if (Math.abs(determinant) < 1e-3) return undefined
  return [
    determinant3(xz, xy, x1, yz, yy, y1, z1, y1, n) / determinant,
    determinant3(xx, xz, x1, xy, yz, y1, x1, z1, n) / determinant,
    determinant3(xx, xy, xz, xy, yy, yz, x1, y1, z1) / determinant,
  ]
}

function determinant3(a, b, c, d, e, f, g, h, i) {
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)
}

function toCorners({ ring, plane, samples }) {
  const measured = samples.map(sample => sample[2]).toSorted((a, b) => a - b)
  // Extended to the outline a plane may shoot past anything that was measured.
  const lowest = Math.max(MIN_WALL_HEIGHT, measured[Math.floor(measured.length * 0.05)] - 1.2)
  const highest = measured[Math.floor(measured.length * 0.95)] + 0.8
  return ring.map(point => [point[0], point[1], Math.max(lowest, Math.min(highest, heightAt(plane, point)))])
}

/** Closes the small gaps where roof parts meet. */
function weld(parts) {
  const corners = parts.flat()
  const original = corners.map(corner => corner[2])
  corners.forEach((corner, index) => {
    const joined = original.filter((height, other) =>
      Math.abs(height - original[index]) < MAX_WELD_GAP
      && Math.hypot(corners[other][0] - corner[0], corners[other][1] - corner[1]) < 0.15)
    corner[2] = joined.reduce((total, height) => total + height, 0) / joined.length
  })
  return parts
}

function heightAt([a, b, c], [x, y]) {
  return a * x + b * y + c
}

function middleOf(points) {
  const total = points.reduce(([x, y], point) => [x + point[0], y + point[1]], [0, 0])
  return [total[0] / points.length, total[1] / points.length]
}
