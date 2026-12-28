/**
 * Downloads the streets of Blaasveld from OpenStreetMap (Overpass API), clips them to the
 * boundary of the deelgemeente and writes them to the street quiz data file.
 *
 * Usage: node scripts/fetch-streets.mjs
 *
 * Public Overpass servers are shared and rate limited: run this only when the data needs a refresh.
 * Set OVERPASS_URL to use another server, e.g. OVERPASS_URL=https://overpass.kumi.systems/api/interpreter
 *
 * Map data © OpenStreetMap contributors, available under the Open Database License (ODbL).
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const OVERPASS_URL = process.env.OVERPASS_URL ?? 'https://overpass-api.de/api/interpreter'
const BOUNDARY_RELATION = 3899300
const OUTPUT = new URL('../src/domains/quiz/infrastructure/street-map.data.ts', import.meta.url)

/** Streets shorter than this inside the boundary are border stubs, not streets of Blaasveld. */
const MIN_STREET_LENGTH_M = 60
/** Douglas-Peucker tolerance. */
const SIMPLIFY_M = 1.5
const DECIMALS = 5
/** How far around the boundary the faint surroundings reach, relative to its size. */
const SURROUNDINGS_PADDING = 0.25
/** The download covers Blaasveld widened this much on every side, enough for Groot Blaasveld and its surroundings. */
const DOWNLOAD_PADDING = 0.6
/** A street must continue this far beyond the boundary before its whole outline is stored. */
const MIN_OUTSIDE_LENGTH_M = 10
const MAX_ATTEMPTS = 3
const RETRY_DELAY_MS = 30_000
const REQUEST_TIMEOUT_MS = 180_000
/** Answers are kept for a day, so a failed run can be repeated without asking the server everything again. */
const CACHE_DIR = join(tmpdir(), 'blaasveld-overpass-cache')
const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000

/** Spelling variants in OpenStreetMap that refer to the same street. */
const NAME_FIXES = {
  'Alfred de Tayestraat': 'Alfred De Taeyestraat',
  'Mechelsesteenweg / Steenweg op Blaasveld': 'Mechelsesteenweg',
}

const M_PER_LAT = 111_200
const M_PER_LNG = 69_960

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

const cachePath = body => join(CACHE_DIR, `${createHash('sha256').update(body).digest('hex').slice(0, 16)}.json`)

const readCache = async (body) => {
  try {
    const { savedAt, elements } = JSON.parse(await readFile(cachePath(body), 'utf8'))
    return Date.now() - savedAt < CACHE_MAX_AGE_MS ? elements : undefined
  } catch {
    return undefined
  }
}

const writeCache = async (body, elements) => {
  await mkdir(CACHE_DIR, { recursive: true })
  await writeFile(cachePath(body), JSON.stringify({ savedAt: Date.now(), elements }))
}

/** Runs an Overpass query, retrying a few times, slowly, when the shared server is busy. */
const query = async (body, attempt = 1) => {
  const cached = await readCache(body)
  if (cached) {
    return cached
  }
  const response = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'blaasveld-net-street-quiz' },
    body: new URLSearchParams({ data: `[out:json][timeout:90];${body}` }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }).catch(error => ({ ok: false, status: 504, text: async () => String(error) }))
  if (response.ok) {
    const { elements } = await response.json()
    await writeCache(body, elements)
    return elements
  }
  if (attempt >= MAX_ATTEMPTS || ![429, 502, 503, 504].includes(response.status)) {
    throw new Error(`Overpass answered ${response.status}: ${(await response.text()).slice(0, 200)}`)
  }
  await wait(attempt * RETRY_DELAY_MS)
  return query(body, attempt + 1)
}

const toPoints = geometry => geometry.map(({ lat, lon }) => [lat, lon])

const samePoint = (a, b) => a[0] === b[0] && a[1] === b[1]

/** Joins the outer ways of the boundary relation into one closed ring. */
const assembleRing = (ways) => {
  const pending = ways.map(toPoints)
  const ring = pending.shift()
  while (pending.length > 0) {
    const end = ring.at(-1)
    const index = pending.findIndex(way => samePoint(way[0], end) || samePoint(way.at(-1), end))
    if (index === -1) {
      throw new Error('The boundary ways do not form a ring')
    }
    const [way] = pending.splice(index, 1)
    ring.push(...(samePoint(way[0], end) ? way : way.toReversed()).slice(1))
  }
  return ring
}

const isInside = ([lat, lng], ring) => {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [latI, lngI] = ring[i]
    const [latJ, lngJ] = ring[j]
    if ((latI > lat) !== (latJ > lat) && lng < (lngJ - lngI) * (lat - latI) / (latJ - latI) + lngI) {
      inside = !inside
    }
  }
  return inside
}

/** Parameter along segment a-b where it crosses segment c-d, if it does. */
const crossing = (a, b, c, d) => {
  const r = [b[0] - a[0], b[1] - a[1]]
  const s = [d[0] - c[0], d[1] - c[1]]
  const denominator = r[0] * s[1] - r[1] * s[0]
  if (denominator === 0) {
    return undefined
  }
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / denominator
  const u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / denominator
  return t > 0 && t < 1 && u >= 0 && u <= 1 ? t : undefined
}

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** Cuts a line at the boundary and keeps the pieces inside. */
const clip = (line, ring) => {
  const pieces = []
  let current = []
  const flush = () => {
    if (current.length > 1) {
      pieces.push(current)
    }
    current = []
  }
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i]
    const b = line[i + 1]
    const cuts = [0]
    for (let k = 0; k < ring.length - 1; k++) {
      const t = crossing(a, b, ring[k], ring[k + 1])
      if (t !== undefined) {
        cuts.push(t)
      }
    }
    cuts.push(1)
    cuts.sort((x, y) => x - y)
    for (let k = 0; k < cuts.length - 1; k++) {
      const start = lerp(a, b, cuts[k])
      const end = lerp(a, b, cuts[k + 1])
      if (isInside(lerp(start, end, 0.5), ring)) {
        if (current.length === 0) {
          current.push(start)
        }
        current.push(end)
      } else {
        flush()
      }
    }
  }
  flush()
  return pieces
}

const distance = (a, b) => Math.hypot((a[0] - b[0]) * M_PER_LAT, (a[1] - b[1]) * M_PER_LNG)

const lengthOf = line => line.slice(1).reduce((sum, point, i) => sum + distance(line[i], point), 0)

const distanceToSegment = (p, a, b) => {
  const ax = a[1] * M_PER_LNG
  const ay = a[0] * M_PER_LAT
  const dx = b[1] * M_PER_LNG - ax
  const dy = b[0] * M_PER_LAT - ay
  const px = p[1] * M_PER_LNG - ax
  const py = p[0] * M_PER_LAT - ay
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, (px * dx + py * dy) / lengthSquared))
  return Math.hypot(px - t * dx, py - t * dy)
}

const simplify = (line) => {
  if (line.length < 3) {
    return line
  }
  let farthest = 0
  let index = 0
  for (let i = 1; i < line.length - 1; i++) {
    const d = distanceToSegment(line[i], line[0], line.at(-1))
    if (d > farthest) {
      farthest = d
      index = i
    }
  }
  if (farthest <= SIMPLIFY_M) {
    return [line[0], line.at(-1)]
  }
  return [...simplify(line.slice(0, index + 1)).slice(0, -1), ...simplify(line.slice(index))]
}

const round = value => Number(value.toFixed(DECIMALS))

const compact = line => simplify(line).map(([lat, lng]) => [round(lat), round(lng)])

const slugify = name => name
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

/** The bounding box of a ring, widened on every side by a share of its size, as an Overpass "south,west,north,east" filter. */
const surroundingBox = (ring, padding) => {
  const lats = ring.map(([lat]) => lat)
  const lngs = ring.map(([, lng]) => lng)
  const padLat = (Math.max(...lats) - Math.min(...lats)) * padding
  const padLng = (Math.max(...lngs) - Math.min(...lngs)) * padding
  return [Math.min(...lats) - padLat, Math.min(...lngs) - padLng, Math.max(...lats) + padLat, Math.max(...lngs) + padLng].map(round).join(',')
}

/** The corners of an Overpass bounding box, as a closed ring. */
const boxRing = (box) => {
  const [south, west, north, east] = box.split(',').map(Number)
  return [[south, west], [north, west], [north, east], [south, east], [south, west]]
}

const nameOf = way => NAME_FIXES[way.tags.name] ?? way.tags.name

const totalLength = lines => lines.reduce((sum, line) => sum + lengthOf(line), 0)

/**
 * The ways of a street, extended with the ways of the same name that connect to it, directly or through each other.
 * A street of the same name in a neighbouring village is not connected, so it is left out.
 */
const connectedWays = (start, candidates) => {
  const ways = [...start]
  const nodes = new Set(start.flatMap(way => way.geometry.map(({ lat, lon }) => `${lat},${lon}`)))
  const pending = candidates.filter(candidate => !start.some(way => way.id === candidate.id))
  let added = true
  while (added) {
    added = false
    for (const candidate of [...pending]) {
      const keys = candidate.geometry.map(({ lat, lon }) => `${lat},${lon}`)
      if (keys.some(key => nodes.has(key))) {
        ways.push(candidate)
        keys.forEach(key => nodes.add(key))
        pending.splice(pending.indexOf(candidate), 1)
        added = true
      }
    }
  }
  return ways
}

const clipAll = (ways, ring) => ways.flatMap(way => clip(toPoints(way.geometry), ring)).map(compact)

/**
 * Groot Blaasveld: Blaasveld plus the land around it up to the canal in the west, Koning Boudewijnlaan (N16)
 * in the south, Beukenhofstraat and Schotelveldstraat in the east and Heindonksesteenweg and Victor Dumonlaan in
 * the north. Each side follows its road or waterway between two approximate points; a side that follows nothing
 * by name runs along the official boundary of Blaasveld.
 * A side with a margin lies that many metres outside its road. Roads with separate carriageways need one: those
 * are separate lines, and a boundary right on top of one of them would cut off the other.
 */
const GREATER_BLAASVELD_SIDES = [
  { follows: ['Zeekanaal Brussel-Schelde'], from: [51.06272, 4.36412], to: [51.04218, 4.36048] },
  { follows: ['Koning Boudewijnlaan'], from: [51.04218, 4.36048], to: [51.04629, 4.39408], marginM: 15 },
  { follows: ['Mechelsesteenweg', 'Steenweg op Blaasveld', 'Mechelsesteenweg / Steenweg op Blaasveld'], from: [51.04616, 4.39502], to: [51.04701, 4.40123], marginM: 15 },
  { from: [51.04705, 4.40123], to: [51.04991, 4.39844] },
  { follows: ['Beukenhofstraat'], from: [51.04989, 4.39848], to: [51.05068, 4.40056], marginM: 15 },
  { follows: ['Schotelveldstraat'], from: [51.05068, 4.40056], to: [51.05515, 4.39743], marginM: 15 },
]
/** The north side, from the end of Heindonksesteenweg back to the canal. */
const GREATER_BLAASVELD_NORTH_SIDE = { follows: ['Heindonksesteenweg', 'Victor Dumonlaan'], from: [51.06609, 4.38471], to: [51.06383, 4.36491], marginM: 15 }
/** Where the north side meets the boundary of Blaasveld. */
const GREATER_BLAASVELD_NORTH_CORNER = [51.06568, 4.38516]
/** Where the north side meets the canal, which has no point of its own there to follow it from. */
const GREATER_BLAASVELD_CANAL_CORNER = [51.0639, 4.36428]

const pointKey = point => `${point[0]},${point[1]}`

/** The shortest route along a set of lines, between the points of those lines nearest to two given points. */
const route = (lines, from, to) => {
  const points = new Map()
  const neighbours = new Map()
  for (const line of lines) {
    line.forEach((point, i) => {
      points.set(pointKey(point), point)
      if (i > 0) {
        for (const [a, b] of [[line[i - 1], point], [point, line[i - 1]]]) {
          neighbours.set(pointKey(a), [...(neighbours.get(pointKey(a)) ?? []), [pointKey(b), distance(a, b)]])
        }
      }
    })
  }
  const nearest = target => [...points.keys()].reduce((best, key) => distance(points.get(key), target) < distance(points.get(best), target) ? key : best)
  const start = nearest(from)
  const goal = nearest(to)
  const cost = new Map([[start, 0]])
  const previous = new Map()
  const visited = new Set()
  for (;;) {
    const [current, currentCost] = [...cost].filter(([key]) => !visited.has(key)).reduce((best, entry) => entry[1] < best[1] ? entry : best, [undefined, Infinity])
    if (current === undefined) {
      throw new Error(`No route from ${from} to ${to}`)
    }
    if (current === goal) {
      break
    }
    visited.add(current)
    for (const [next, length] of neighbours.get(current) ?? []) {
      if (currentCost + length < (cost.get(next) ?? Infinity)) {
        cost.set(next, currentCost + length)
        previous.set(next, current)
      }
    }
  }
  const path = [goal]
  while (path[0] !== start) {
    path.unshift(previous.get(path[0]))
  }
  return path.map(key => points.get(key))
}

/** Moves a line sideways, to the right of its direction: the outside of Groot Blaasveld, whose sides run counterclockwise. */
function shiftOutward(line, metres) {
  const simplified = simplify(line)
  return simplified.map((point, i) => {
    const before = simplified[Math.max(i - 1, 0)]
    const after = simplified[Math.min(i + 1, simplified.length - 1)]
    const north = (after[0] - before[0]) * M_PER_LAT
    const east = (after[1] - before[1]) * M_PER_LNG
    const length = Math.hypot(north, east)
    return [point[0] - east / length * metres / M_PER_LAT, point[1] + north / length * metres / M_PER_LNG]
  })
}

/** The line of one side of Groot Blaasveld: along its road or waterway, or a little outside it, or along the official boundary. */
function sideLine({ follows, from, to, marginM }, ways, officialLines) {
  const line = route(follows ? ways.filter(way => follows.includes(way.tags.name)).map(way => toPoints(way.geometry)) : officialLines, from, to)
  return marginM ? shiftOutward(line, marginM) : line
}

/** Points closer than this to a boundary count as lying on it. */
const ON_BOUNDARY_M = 1

const nearestEdge = (ring, point) => {
  let best = { index: 0, distance: Infinity }
  for (let i = 0; i < ring.length - 1; i++) {
    const d = distanceToSegment(point, ring[i], ring[i + 1])
    if (d < best.distance) {
      best = { index: i, distance: d }
    }
  }
  return best
}

/** Where the segment from a to b crosses the ring: the edge it crosses and the point, nearest to `near` (a or b). */
const crossingOnRing = (ring, a, b, near) => {
  const onBoundary = near === a ? a : b
  const edge = nearestEdge(ring, onBoundary)
  if (edge.distance < ON_BOUNDARY_M) {
    return { index: edge.index, point: onBoundary }
  }
  const hits = []
  for (let i = 0; i < ring.length - 1; i++) {
    const t = crossing(a, b, ring[i], ring[i + 1])
    if (t !== undefined) {
      hits.push({ index: i, t })
    }
  }
  const hit = hits.reduce((best, candidate) => (near === b ? candidate.t > best.t : candidate.t < best.t) ? candidate : best)
  return { index: hit.index, point: lerp(a, b, hit.t) }
}

const areaOf = ring => Math.abs(ring.slice(1).reduce((sum, point, i) => sum + ring[i][1] * point[0] - point[1] * ring[i][0], 0)) / 2

/** The ring points from index `from` up to and including `to`, wrapping around. */
const cyclic = (open, from, to) => {
  const path = []
  for (let i = from % open.length; ; i = (i + 1) % open.length) {
    path.push(open[i])
    if (i === to % open.length) {
      return path
    }
  }
}

/**
 * Widens a ring so it covers another one: wherever the inner ring pokes out, the outer ring is rerouted along it.
 * @param outer - The ring to widen, closed.
 * @param inner - The ring that must lie inside it, closed.
 */
const coverRing = (outer, inner) => {
  let result = outer
  const innerOpen = inner.slice(0, -1)
  for (let guard = 0; guard < 50; guard++) {
    const outside = innerOpen.map(point => !isInside(point, result) && nearestEdge(result, point).distance >= ON_BOUNDARY_M)
    const start = outside.findIndex((out, i) => out && !outside[(i - 1 + innerOpen.length) % innerOpen.length])
    if (start === -1) {
      return result
    }
    let end = start
    while (outside[(end + 1) % innerOpen.length]) {
      end = (end + 1) % innerOpen.length
    }
    const run = cyclic(innerOpen, start, end)
    const before = innerOpen[(start - 1 + innerOpen.length) % innerOpen.length]
    const after = innerOpen[(end + 1) % innerOpen.length]
    const entry = crossingOnRing(result, before, run[0], before)
    const exit = crossingOnRing(result, run.at(-1), after, after)
    const open = result.slice(0, -1)
    // Two ways to splice the run in; the right one gives the larger area, since the ring must grow.
    const forward = [entry.point, ...run, exit.point, ...cyclic(open, exit.index + 1, entry.index)]
    const backward = [exit.point, ...run.toReversed(), entry.point, ...cyclic(open, entry.index + 1, exit.index)]
    const spliced = areaOf([...forward, forward[0]]) > areaOf([...backward, backward[0]]) ? forward : backward
    result = [...spliced, spliced[0]]
  }
  throw new Error('Could not make Groot Blaasveld cover Blaasveld')
}

/** Builds the ring of Groot Blaasveld from its sides and the east boundary of Blaasveld. */
const greaterBlaasveldRing = (ring, ways) => {
  const sides = GREATER_BLAASVELD_SIDES.flatMap(side => sideLine(side, ways, [ring]))
  const nearestIndex = target => ring.reduce((best, point, i) => distance(point, target) < distance(ring[best], target) ? i : best, 0)
  const east = nearestIndex(sides.at(-1))
  const north = nearestIndex(GREATER_BLAASVELD_NORTH_CORNER)
  const open = ring.slice(0, -1)
  const walk = (step) => {
    const path = []
    for (let i = east; ; i = (i + step + open.length) % open.length) {
      path.push(open[i])
      if (i === north) {
        return path
      }
    }
  }
  // From Schotelveldstraat to the north corner, Groot Blaasveld follows the outer, eastern side of Blaasveld.
  const meanLng = path => path.reduce((sum, point) => sum + point[1], 0) / path.length
  const [clockwise, counterClockwise] = [walk(1), walk(-1)]
  const eastSide = meanLng(clockwise) > meanLng(counterClockwise) ? clockwise : counterClockwise
  const result = [...sides, ...eastSide, ...sideLine(GREATER_BLAASVELD_NORTH_SIDE, ways, [ring]), GREATER_BLAASVELD_CANAL_CORNER]
  // Where the sides cut through a corner of Blaasveld, follow Blaasveld's own boundary around it instead.
  return coverRing([...result, result[0]], ring)
}

/** Everything one quiz area needs: its boundary, its streets and the features inside it. */
const buildArea = (ring, extent, namedWays, surrounding) => {
  const byName = new Map()
  for (const way of namedWays.filter(way => way.tags.highway)) {
    const lines = clip(toPoints(way.geometry), ring)
    if (lines.length > 0) {
      const name = nameOf(way)
      byName.set(name, [...(byName.get(name) ?? []), way])
    }
  }
  const streets = [...byName]
    .map(([name, ways]) => {
      const lines = ways.flatMap(way => clip(toPoints(way.geometry), ring))
      const whole = connectedWays(ways, namedWays.filter(way => way.tags.highway && nameOf(way) === name)).flatMap(way => clip(toPoints(way.geometry), extent))
      return { id: slugify(name), name, lines, whole, length: totalLength(lines) }
    })
    .filter(street => street.length >= MIN_STREET_LENGTH_M)
    .sort((a, b) => a.name.localeCompare(b.name, 'nl'))
    .map(({ id, name, lines, whole, length }) => ({
      id,
      name,
      lines: lines.map(compact),
      outline: totalLength(whole) > length + MIN_OUTSIDE_LENGTH_M ? whole.map(compact) : undefined,
    }))
  const inside = test => surrounding.filter(way => test(way.tags))
  return {
    boundary: compact(ring),
    streets,
    paths: clipAll(inside(tags => tags.highway && !tags.name), ring),
    waterways: clipAll(inside(tags => tags.waterway), ring),
    water: inside(tags => tags.natural === 'water' || tags.landuse === 'basin')
      .filter(way => way.geometry.some(({ lat, lon }) => isInside([lat, lon], ring)))
      .map(way => compact(toPoints(way.geometry))),
    railways: clipAll(inside(tags => tags.railway), ring),
    extent,
  }
}

const formatArea = (key, area) => `  '${key}': {
    boundary: ${JSON.stringify(area.boundary)},
    streets: [
${area.streets.map(({ id, name, lines, outline }) => `      { id: '${id}', name: '${name}', lines: ${JSON.stringify(lines)}${outline ? `, outline: ${JSON.stringify(outline)}` : ''} },`).join('\n')}
    ],
    paths: ${JSON.stringify(area.paths)},
    waterways: ${JSON.stringify(area.waterways)},
    water: ${JSON.stringify(area.water)},
    railways: ${JSON.stringify(area.railways)},
    surroundings: { extent: ${JSON.stringify(area.extent)}, ...SURROUNDINGS },
  },`

const main = async () => {
  const [relation] = await query(`rel(${BOUNDARY_RELATION});out geom;`)
  const ring = assembleRing(relation.members.filter(member => member.type === 'way' && member.role === 'outer').map(member => member.geometry))

  // Everything is downloaded once, for a box wide enough for Groot Blaasveld and the land around it.
  const box = surroundingBox(ring, DOWNLOAD_PADDING)
  const namedWays = await query(`(way["highway"]["name"](${box});way["waterway"]["name"](${box}););out geom tags;`)
  const surrounding = await query(`(
    way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|track|cycleway)$"](${box});
    way["waterway"~"^(river|canal|stream)$"](${box});
    way["natural"="water"](${box});
    way["landuse"="basin"](${box});
    way["railway"="rail"](${box});
  );out geom tags;`)

  const greaterRing = greaterBlaasveldRing(ring, namedWays)
  const areas = {
    'blaasveld': buildArea(ring, boxRing(surroundingBox(ring, SURROUNDINGS_PADDING)), namedWays, surrounding),
    'groot-blaasveld': buildArea(greaterRing, boxRing(surroundingBox(greaterRing, SURROUNDINGS_PADDING)), namedWays, surrounding),
  }

  // The surroundings are not clipped: the quiz shows them faintly through the mask around the area.
  const unclipped = test => JSON.stringify(surrounding.filter(way => test(way.tags)).map(way => compact(toPoints(way.geometry))))
  const source = `// Generated by scripts/fetch-streets.mjs. Do not edit by hand.
// Map data © OpenStreetMap contributors, available under the Open Database License (ODbL).
import type { StreetMap, StreetQuizArea, Surroundings } from '../domain'

const SURROUNDINGS: Omit<Surroundings, 'extent'> = {
  roads: ${unclipped(tags => tags.highway)},
  waterways: ${unclipped(tags => tags.waterway)},
  water: ${unclipped(tags => tags.natural === 'water' || tags.landuse === 'basin')},
  railways: ${unclipped(tags => tags.railway)},
}

export const STREET_MAPS: Record<StreetQuizArea, StreetMap> = {
${Object.entries(areas).map(([key, area]) => formatArea(key, area)).join('\n')}
}
`
  await writeFile(OUTPUT, source)
  for (const [key, area] of Object.entries(areas)) {
    console.log(`${key}: ${area.streets.length} streets, ${area.streets.filter(street => street.outline).length} continue beyond the boundary`)
  }
}

await main()
