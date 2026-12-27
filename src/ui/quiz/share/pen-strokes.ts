export type Point = readonly [x: number, y: number]

const SEGMENT_LENGTH = 28
const WOBBLE = 0.9

/**
 * A line through the points as if drawn by hand: slightly unsteady, and gone over twice.
 * The same points always give the same line.
 */
export function penLine(...points: Point[]) {
  return `${unsteadyLine(points, 1)} ${unsteadyLine(points, 2)}`
}

/**
 * Pen strokes that fill a four-sided shape, running from its first side (a–b) to the opposite one (d–c).
 * @param corners - The corners a, b, c and d, going around.
 * @param count - The number of strokes.
 */
export function hatching([a, b, c, d]: readonly [Point, Point, Point, Point], count: number) {
  return Array.from({ length: count }, (_, index) => {
    const position = (index + 0.5) / count
    return unsteadyLine([between(a, b, position), between(d, c, position)], index)
  }).join(' ')
}

/**
 * A pointed Gothic window.
 */
export function lancet({ x, top, bottom, width }: { x: number, top: number, bottom: number, width: number }) {
  const left = x - width / 2
  const right = x + width / 2
  const shoulder = top + width * 0.9
  const curve = top + width * 0.3
  return `M${left},${bottom} V${shoulder} Q${left},${curve} ${x},${top} Q${right},${curve} ${right},${shoulder} V${bottom} Z`
}

/**
 * Loose loops of foliage between two points.
 */
export function foliage([fromX, fromY]: Point, [toX, toY]: Point, size: number) {
  const count = Math.max(2, Math.round(Math.hypot(toX - fromX, toY - fromY) / (size * 0.6)))
  const loops = Array.from({ length: count }, (_, index) => {
    const [x, middleY] = between([fromX, fromY], [toX, toY], index / (count - 1))
    const y = middleY + size * 0.4 * noise(size, index)
    const radius = size * (0.85 + 0.5 * noise(index, size))
    return `M${round(x - radius)},${round(y)} q${round(radius * 0.2)},${round(-radius * 1.5)} ${round(radius)},${round(-radius)} q${round(radius * 1.2)},${round(radius * 0.1)} ${round(radius * 0.7)},${round(radius * 1.1)}`
  })
  return loops.join(' ')
}

function unsteadyLine(points: readonly Point[], seed: number) {
  const steps = points.slice(1).flatMap((to, index) => {
    const from = points[index]!
    const count = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / SEGMENT_LENGTH))
    return Array.from({ length: count }, (_, step) => between(from, to, (step + 1) / count))
  })
  return `M${[points[0]!, ...steps].map(([x, y]) => `${round(x + wobble(x, y + seed))},${round(y + wobble(y, x + seed))}`).join(' L')}`
}

function between([x1, y1]: Point, [x2, y2]: Point, position: number): Point {
  return [x1 + (x2 - x1) * position, y1 + (y2 - y1) * position]
}

function wobble(a: number, b: number) {
  return noise(a, b) * WOBBLE
}

/** A repeatable "random" number in [-1, 1]. */
function noise(a: number, b: number) {
  return Math.sin(a * 12.9898 + b * 78.233)
}

function round(value: number) {
  return Math.round(value * 10) / 10
}
