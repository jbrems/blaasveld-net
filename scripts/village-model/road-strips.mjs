/** Lines are tested for gaps every so many metres. */
const STEP = 2
/** The corner of a sharp bend may stick out this much further than the side of the road. */
const MAX_MITRE = 2

/**
 * Turns the middle line of a road into the area it covers.
 */
export function toStrip(line, width) {
  const points = line.filter((point, index) => index === 0 || distance(point, line[index - 1]) > 0.05)
  if (points.length < 2) return undefined
  const offsets = points.map((_, index) => cornerOffset(points, index, width / 2))
  return [
    ...points.map(([x, y], index) => [x + offsets[index][0], y + offsets[index][1]]),
    ...points.map(([x, y], index) => [x - offsets[index][0], y - offsets[index][1]]).reverse(),
  ]
}

/** How many metres of a line pass the test. */
export function lengthWhere(line, test) {
  return sample(line).filter(test).length * STEP
}

/** The stretches of a line that pass the test, leaving out the ones shorter than the given length. */
export function stretchesWhere(line, test, minLength) {
  const stretches = [[]]
  for (const point of sample(line)) {
    if (test(point)) stretches.at(-1).push(point)
    else if (stretches.at(-1).length > 0) stretches.push([])
  }
  return stretches.filter(stretch => stretch.length > 1 && stretch.length * STEP >= minLength)
}

function sample(line) {
  return line.slice(1).flatMap((to, index) => {
    const from = line[index]
    const steps = Math.max(1, Math.round(distance(from, to) / STEP))
    return Array.from({ length: steps }, (_, step) => {
      const share = (step + 0.5) / steps
      return [from[0] + share * (to[0] - from[0]), from[1] + share * (to[1] - from[1])]
    })
  })
}

function cornerOffset(points, index, half) {
  const before = normalOf(points[Math.max(0, index - 1)], points[Math.max(1, index)])
  const after = normalOf(points[Math.min(points.length - 2, index)], points[Math.min(points.length - 1, index + 1)])
  const sum = [before[0] + after[0], before[1] + after[1]]
  const length = Math.hypot(...sum)
  if (length < 0.1) return [after[0] * half, after[1] * half]
  const reach = half * Math.min(MAX_MITRE, 2 / length)
  return [sum[0] / length * reach, sum[1] / length * reach]
}

function normalOf(from, to) {
  const length = distance(from, to)
  return [(from[1] - to[1]) / length, (to[0] - from[0]) / length]
}

function distance(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}
