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
import { writeFile } from 'node:fs/promises'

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
const MAX_ATTEMPTS = 3
const RETRY_DELAY_MS = 30_000

/** Spelling variants in OpenStreetMap that refer to the same street. */
const NAME_FIXES = { 'Alfred de Tayestraat': 'Alfred De Taeyestraat' }

const M_PER_LAT = 111_200
const M_PER_LNG = 69_960

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

/** Runs an Overpass query, retrying a few times, slowly, when the shared server is busy. */
const query = async (body, attempt = 1) => {
  const response = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'blaasveld-net-street-quiz' },
    body: new URLSearchParams({ data: `[out:json][timeout:90];${body}` }),
  })
  if (response.ok) {
    return (await response.json()).elements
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

/** The bounding box of the boundary, widened on every side, as an Overpass "south,west,north,east" filter. */
const surroundingBox = (ring) => {
  const lats = ring.map(([lat]) => lat)
  const lngs = ring.map(([, lng]) => lng)
  const padLat = (Math.max(...lats) - Math.min(...lats)) * SURROUNDINGS_PADDING
  const padLng = (Math.max(...lngs) - Math.min(...lngs)) * SURROUNDINGS_PADDING
  return [Math.min(...lats) - padLat, Math.min(...lngs) - padLng, Math.max(...lats) + padLat, Math.max(...lngs) + padLng].map(round).join(',')
}

/** The corners of an Overpass bounding box, as a closed ring. */
const boxRing = (box) => {
  const [south, west, north, east] = box.split(',').map(Number)
  return [[south, west], [north, west], [north, east], [south, east], [south, west]]
}

const clipAll = (ways, ring) => ways.flatMap(way => clip(toPoints(way.geometry), ring)).map(compact)

const main = async () => {
  const [relation] = await query(`rel(${BOUNDARY_RELATION});out geom;`)
  const ring = assembleRing(relation.members.filter(member => member.type === 'way' && member.role === 'outer').map(member => member.geometry))
  const area = `rel(${BOUNDARY_RELATION});map_to_area->.a;`

  const namedWays = await query(`${area}way(area.a)["highway"]["name"];out geom tags;`)
  const byName = new Map()
  for (const way of namedWays) {
    const name = NAME_FIXES[way.tags.name] ?? way.tags.name
    byName.set(name, [...(byName.get(name) ?? []), ...clip(toPoints(way.geometry), ring)])
  }
  const streets = [...byName]
    .map(([name, lines]) => ({ id: slugify(name), name, lines, length: lines.reduce((sum, line) => sum + lengthOf(line), 0) }))
    .filter(street => street.length >= MIN_STREET_LENGTH_M)
    .sort((a, b) => a.name.localeCompare(b.name, 'nl'))
    .map(({ id, name, lines }) => ({ id, name, lines: lines.map(compact) }))

  const otherRoads = await query(`${area}way(area.a)["highway"][!"name"]["highway"~"^(primary|secondary|tertiary|unclassified|residential|living_street|track|cycleway)$"];out geom;`)
  const waterways = await query(`${area}way(area.a)["waterway"~"^(river|canal|stream)$"];out geom;`)
  const water = await query(`${area}(way(area.a)["natural"="water"];way(area.a)["landuse"="basin"];);out geom;`)
  const railways = await query(`${area}way(area.a)["railway"="rail"];out geom;`)

  // The surroundings are not clipped: the quiz shows them faintly through the mask around Blaasveld.
  const box = surroundingBox(ring)
  const surrounding = await query(`(
    way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|living_street|track|cycleway)$"](${box});
    way["waterway"~"^(river|canal|stream)$"](${box});
    way["natural"="water"](${box});
    way["landuse"="basin"](${box});
    way["railway"="rail"](${box});
  );out geom tags;`)
  const unclipped = test => surrounding.filter(way => test(way.tags)).map(way => compact(toPoints(way.geometry)))

  const data = {
    boundary: compact(ring),
    streets,
    paths: clipAll(otherRoads, ring),
    waterways: clipAll(waterways, ring),
    water: water.filter(way => way.geometry.some(({ lat, lon }) => isInside([lat, lon], ring))).map(way => compact(toPoints(way.geometry))),
    railways: clipAll(railways, ring),
    surroundings: {
      extent: boxRing(box),
      roads: unclipped(tags => tags.highway),
      waterways: unclipped(tags => tags.waterway),
      water: unclipped(tags => tags.natural === 'water' || tags.landuse === 'basin'),
      railways: unclipped(tags => tags.railway),
    },
  }

  const json = key => JSON.stringify(data[key])
  const source = `// Generated by scripts/fetch-streets.mjs. Do not edit by hand.
// Map data © OpenStreetMap contributors, available under the Open Database License (ODbL).
import type { StreetMap } from '../domain'

export const STREET_MAP_DATA: StreetMap = {
  boundary: ${json('boundary')},
  streets: [
${streets.map(({ id, name, lines }) => `    { id: '${id}', name: '${name}', lines: ${JSON.stringify(lines)} },`).join('\n')}
  ],
  paths: ${json('paths')},
  waterways: ${json('waterways')},
  water: ${json('water')},
  railways: ${json('railways')},
  surroundings: {
    extent: ${JSON.stringify(data.surroundings.extent)},
    roads: ${JSON.stringify(data.surroundings.roads)},
    waterways: ${JSON.stringify(data.surroundings.waterways)},
    water: ${JSON.stringify(data.surroundings.water)},
    railways: ${JSON.stringify(data.surroundings.railways)},
  },
}
`
  await writeFile(OUTPUT, source)
  console.log(`${streets.length} streets written to ${OUTPUT.pathname}`)
}

await main()
