/**
 * Builds the 3D model of Groot Blaasveld and Hazewinkel from open data of Digitaal Vlaanderen: building outlines, roads and
 * water from the GRB, heights from the Digitaal Hoogtemodel Vlaanderen II (LiDAR, 1 m) and roof colours from the
 * most recent orthophoto. Writes the model to the village model data file. The boundaries are those of the street
 * quiz, so run `scripts/fetch-streets.mjs` first if they changed.
 *
 * Usage: node scripts/fetch-village-model.mjs
 *
 * All coordinates are in metres, relative to ORIGIN, until they are written in decimetres. Rasters have cells of one metre.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { STREET_MAPS } from '../src/domains/quiz/infrastructure/street-map.data.ts'
import { fitRoofs } from './village-model/fit-roofs.mjs'
import { toLambert72 } from './village-model/lambert72.mjs'
import { createMask } from './village-model/mask.mjs'
import { clipToRegion, contains, distanceToRing, joinRegions, openRing, toTriangles } from './village-model/polygon.mjs'
import { readBmp, readCoverage } from './village-model/raster.mjs'
import { lengthWhere, stretchesWhere, toStrip } from './village-model/road-strips.mjs'

const SERVICES = 'https://geo.api.vlaanderen.be'
const OUTPUT = new URL('../src/domains/village-model/infrastructure/village-model.data.ts', import.meta.url)
const CACHE_DIR = join(tmpdir(), 'blaasveld-village-model-cache')
const REQUEST_TIMEOUT_MS = 90_000
/** The services are shared: ask for one square kilometre at a time, a few at once. */
const TILE_SIZE = 1000
const MAX_SIMULTANEOUS_REQUESTS = 4

/** The Sint-Amanduskerk, in Lambert 72. */
const ORIGIN = [150_250, 194_015]

/**
 * Hazewinkel, of which Groot Blaasveld only holds a part: the whole rowing lake up to and including the roads around it.
 * Drawn on the orthophoto. The last corners lie inside Groot Blaasveld, where the outline does not matter.
 */
const HAZEWINKEL = [
  [-50, 1105], [-80, 1149], [-20, 1305], [30, 1415], [100, 1565], [130, 1685], [230, 1769], [350, 1781],
  [560, 1741], [780, 1665], [930, 1631], [1420, 1629], [1510, 1589], [1574, 1469], [1620, 1385], [1690, 1315],
  [1770, 1285], [1910, 1301], [2120, 1255], [2290, 1265], [2400, 1215], [2420, 1105], [2390, 985], [2380, 785],
  [2374, 605], [2340, 515], [2230, 529], [2130, 495], [1890, 495], [1450, 785], [650, 945], [250, 1045],
]

/**
 * The canal, of which Groot Blaasveld only holds the near half: the whole width with the road on the far bank, from the
 * Koning Boudewijnlaan to just past the railway bridge. The eastern corners lie inside Groot Blaasveld again.
 */
const CANAL = [
  [-862, -1548], [-847, -1400], [-826, -1200], [-805, -1000], [-790, -800], [-809, -700], [-828, -600], [-832, -500],
  [-819, -400], [-788, -300], [-745, -200], [-711, -100], [-696, 0], [-673, 200], [-653, 400], [-634, 600],
  [-614, 800], [-597, 1000], [-585, 1040], [-605, 1060], [-605, 1105], [-585, 1120], [-576, 1150], [-480, 1150], [-470, 1100], [-330, 1085], [-262, 1075], [-200, 1080],
  [-150, 900], [-400, 700], [-500, 0], [-600, -800], [-680, -1450], [-760, -1548],
]

/** The control building of the railway bridge: registered as an outbuilding, but three storeys high. */
const CONTROL_BUILDING_OIDN = 6737925

/** The church is modelled by hand in the user interface. */
const CHURCH_OIDN = 833874

/** Lower than this and the building was not there yet when the heights were measured. */
const MIN_MEASURED_HEIGHT = 1.8
/** An outbuilding that seems higher than this is hidden under a tree. */
const MAX_OUTBUILDING_HEIGHT = 7
const ESTIMATED_HEIGHT = { house: 6, outbuilding: 2.8 }
/** Pixels this close to an outline mix the roof with the ground next to it. */
const EDGE_MARGIN = 0.6
const MAX_SAMPLES = 1500
/** The GRB service never sends more than this in one answer. */
const MAX_FEATURES = 10_000

const MIN_TREE_HEIGHT = 4
const MAX_TREE_HEIGHT = 32
const TREE_SPACING = 3
/** How far the crown of a tree on the bank may reach over the water. */
const MAX_OVERHANG = 8
/** Trunks stay this far from roads, paths and railways, in metres. What seems a tree there is a branch over the road. */
const ROAD_MARGIN = 2
/** The towers of a lift bridge stand beside the bridge itself, and look like trees from above. */
const BRIDGE_MARGIN = 8

/** Foot and cycle paths, and tracks. */
const PATH_KINDS = new Set([114, 116, 125])
const PATH_WIDTH = 2.4
const DRIVE_WIDTH = 3.5
/** A road line may stick out of the drawn roadway this many metres before it counts as missing. */
const MIN_GAP = 4
/** OpenStreetMap and the GRB may draw the same road this many metres apart. */
const OPENSTREETMAP_TOLERANCE = 7
const MIN_OPENSTREETMAP_LENGTH = 15

const boundary = [HAZEWINKEL, CANAL].reduce(joinRegions, toLocalBoundary(STREET_MAPS['groot-blaasveld'].boundary))
const officialBoundary = toLocalBoundary(STREET_MAPS.blaasveld.boundary)
const region = toTriangles(boundary)
const west = Math.floor(Math.min(...boundary.map(([x]) => x)))
const south = Math.floor(Math.min(...boundary.map(([, y]) => y)))
const width = Math.ceil(Math.max(...boundary.map(([x]) => x))) - west
const height = Math.ceil(Math.max(...boundary.map(([, y]) => y))) - south
const north = south + height

const tiles = listTiles()
const waiting = []
let running = 0

const [buildings, roads, roadLines, structures, water, railways, surface, terrain, photo] = await Promise.all([
  fetchFeatures('GBG'),
  fetchFeatures('WBN'),
  fetchFeatures('Wegsegment'),
  fetchFeatures('KNW'),
  fetchFeatures('WTZ'),
  fetchFeatures('SBN'),
  fetchHeights('DSM'),
  fetchHeights('DTM'),
  fetchPhoto(),
])

const heights = surface.map((value, index) => value - terrain[index])
const outlines = buildings.map(feature => ({
  id: feature.properties.OIDN,
  kind: feature.properties.TYPE === 1 ? 'house' : 'outbuilding',
  ring: toLocalRing(feature.geometry.coordinates[0]),
}))
const waterOutlines = water.map(({ geometry }) => {
  const rings = geometry.coordinates.map(toLocalRing)
  const [xs, ys] = [0, 1].map(axis => rings[0].map(point => point[axis]))
  return { rings, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
})
const modelled = await toBuildings(outlines
  .filter(({ id, ring }) => id !== CHURCH_OIDN && ring.every(point => contains(boundary, point))))

const grid = { west, north, width, height }
const { paved, unpaved } = completeRoads()
const bridges = structures.filter(({ properties }) => properties.LBLTYPE === 'overbrugging')
const treeless = [
  createMask(grid, [...paved, ...unpaved, ...toAreas(railways)], ROAD_MARGIN),
  createMask(grid, toAreas(bridges), BRIDGE_MARGIN),
  // Moored ships and mooring posts look like trees from above.
  createMask(grid, toAreas(water.filter(({ properties }) => Object.values(properties).includes('Kanaal Brussel-Rupel'))), 0),
]

const model = {
  boundary: toDecimetres(boundary),
  officialBoundary: toDecimetres(officialBoundary),
  buildings: modelled,
  roads: toFlatAreas(paved),
  paths: toFlatAreas(unpaved),
  water: toFlatAreas(toAreas(water)),
  railways: toFlatAreas(toAreas(railways)),
  trees: findTrees(),
}

await writeFile(OUTPUT, `// Generated by scripts/fetch-village-model.mjs. Do not edit by hand.
// Source: Grootschalig Referentiebestand (GRB), Digitaal Hoogtemodel Vlaanderen II and orthophotos, Digitaal Vlaanderen.
import type { VillageModel } from '../domain'

// Parsing a text is much faster than compiling and type checking a literal of this size.
export const VILLAGE_MODEL: VillageModel = JSON.parse(\`${toLines(model)}\`)
`)

const estimated = modelled.filter(building => building.estimated).length
const parts = modelled.reduce((total, building) => total + building.roofs.length, 0)
console.log(`${modelled.length} buildings (${estimated} with an estimated height), ${parts} roof parts, ${model.trees.length} trees`)

async function toBuildings(plans) {
  const measured = plans.map((plan) => {
    const samples = samplesInside(plan.ring)
    return { ...plan, samples, estimated: !isMeasured(plan, samples) }
  })
  const fitted = await fitRoofs(measured.filter(({ estimated }) => !estimated))
  return measured.map(({ id, kind, ring, estimated }) => {
    const roofs = estimated
      ? [ring.map(([x, y]) => [x, y, ESTIMATED_HEIGHT[kind]])]
      : fitted.shift()
    return { id, kind, colour: roofColour(ring), ...(estimated && { estimated }), roofs: roofs.map(toDecimetres) }
  })
}

function isMeasured({ id, kind }, samples) {
  const typical = median(samples.map(sample => sample[2]))
  const isUnderTree = kind === 'outbuilding' && id !== CONTROL_BUILDING_OIDN && typical > MAX_OUTBUILDING_HEIGHT
  return typical >= MIN_MEASURED_HEIGHT && !isUnderTree
}

function samplesInside(ring) {
  const all = cellsInside(ring).map(([point, index]) => [...point, heights[index]])
  const inner = all.filter(sample => distanceToRing(ring, sample) > EDGE_MARGIN)
  const usable = inner.length >= 6 ? inner : all
  // Large halls do not need every single measurement.
  const step = Math.ceil(usable.length / MAX_SAMPLES)
  return usable.filter((_, index) => index % step === 0)
}

/** The typical colour of the sunlit half of the roof, as a hexadecimal number. */
function roofColour(ring) {
  const pixels = cellsInside(ring).map(([, index]) => photo[index])
  const sunlit = pixels.sort((a, b) => brightness(b) - brightness(a)).slice(0, Math.ceil(pixels.length / 2))
  const [red, green, blue] = [0, 1, 2].map(channel => median(sunlit.map(pixel => pixel[channel])) ?? 110)
  return red * 65536 + green * 256 + blue
}

function cellsInside(ring) {
  return cellsAround(ring).filter(([point]) => contains(ring, point))
}

/** The middle and the index of every raster cell in the bounding box of a ring. */
function cellsAround(ring) {
  const xs = ring.map(([x]) => x - west)
  const ys = ring.map(([, y]) => north - y)
  const [firstColumn, lastColumn] = [Math.max(0, Math.floor(Math.min(...xs))), Math.min(width - 1, Math.floor(Math.max(...xs)))]
  const [firstRow, lastRow] = [Math.max(0, Math.floor(Math.min(...ys))), Math.min(height - 1, Math.floor(Math.max(...ys)))]
  const cells = []
  for (let row = firstRow; row <= lastRow; row++) {
    for (let column = firstColumn; column <= lastColumn; column++) cells.push([middleOfCell(column, row), row * width + column])
  }
  return cells
}

function middleOfCell(column, row) {
  return [west + column + 0.5, north - row - 0.5]
}

/** Trees are the local high points outside the buildings. */
function findTrees() {
  const built = new Uint8Array(width * height)
  for (const { ring } of outlines) {
    for (const [point, index] of cellsAround(ring)) {
      if (contains(ring, point) || distanceToRing(ring, point) < 1.5) built[index] = 1
    }
  }
  const trees = []
  for (let row = TREE_SPACING; row < height - TREE_SPACING; row++) {
    for (let column = TREE_SPACING; column < width - TREE_SPACING; column++) {
      const top = heights[row * width + column]
      if (built[row * width + column] || top < MIN_TREE_HEIGHT || top > MAX_TREE_HEIGHT) continue
      const point = middleOfCell(column, row)
      if (isLocalTop(column, row, top) && contains(boundary, point) && !isOffshore(point) && !treeless.some(mask => mask.has(point))) trees.push([...point, top])
    }
  }
  return toDecimetres(trees)
}

/** Far from the banks it is not a tree that rises from the water, but a tower or a raft. */
function isOffshore(point) {
  return waterOutlines.some(({ box: [left, bottom, right, top], rings: [ring, ...islands] }) =>
    point[0] > left && point[0] < right && point[1] > bottom && point[1] < top
    && contains(ring, point) && distanceToRing(ring, point) > MAX_OVERHANG && !islands.some(island => contains(island, point)))
}

function isLocalTop(column, row, top) {
  let covered = 0
  for (let dy = -TREE_SPACING; dy <= TREE_SPACING; dy++) {
    for (let dx = -TREE_SPACING; dx <= TREE_SPACING; dx++) {
      const other = heights[(row + dy) * width + column + dx]
      if (other > top) return false
      if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && other > 2) covered++
    }
  }
  // Masts, wires and lamp posts are high too, but narrow.
  return covered >= 5
}

/**
 * The GRB draws the public roadway as areas. Drives, foot and cycle paths and tracks only exist as lines, and a few
 * paths only in OpenStreetMap.
 */
function completeRoads() {
  const roadways = toAreas(roads)
  const drawn = createMask(grid, roadways, 1)
  const missing = roadLines
    .map(({ geometry, properties }) => ({ line: geometry.coordinates.map(toLocal), kind: properties.MORF }))
    .filter(({ line }) => lengthWhere(line, point => !drawn.has(point)) > MIN_GAP)
  const isUnpaved = ({ kind }) => PATH_KINDS.has(kind)
  const drives = missing.filter(road => !isUnpaved(road)).map(({ line }) => toStrip(line, DRIVE_WIDTH))
  const paths = missing.filter(isUnpaved).map(({ line }) => toStrip(line, PATH_WIDTH))
  const known = [...roadways, ...drives, ...paths].filter(Boolean)
  const nearby = createMask(grid, known, OPENSTREETMAP_TOLERANCE)

  const { streets, paths: tracks, surroundings } = STREET_MAPS['groot-blaasveld']
  const toMissingStrips = (lines, stripWidth) => lines
    .map(line => line.map(position => toLocal(toLambert72(position))))
    .flatMap(line => stretchesWhere(line, point => contains(boundary, point) && !nearby.has(point), MIN_OPENSTREETMAP_LENGTH))
    .map(line => toStrip(line, stripWidth))
  const extraRoads = toMissingStrips([...streets.flatMap(({ lines }) => lines), ...surroundings.roads], DRIVE_WIDTH)
  const extraPaths = toMissingStrips(tracks, PATH_WIDTH)
  console.log(`Added ${drives.length} drives, ${paths.length} paths, and from OpenStreetMap ${extraRoads.length} roads and ${extraPaths.length} paths`)
  return {
    paved: [...roadways, ...drives, ...extraRoads].filter(Boolean),
    unpaved: [...paths, ...extraPaths].filter(Boolean),
  }
}

function toAreas(features) {
  return features.flatMap(({ geometry }) => {
    const [ring, ...holes] = geometry.coordinates.map(toLocalRing)
    return holes.length === 0 ? [ring] : toTriangles(ring, holes)
  })
}

function toFlatAreas(areas) {
  return areas.flatMap(ring => clipToRegion(ring, region)).map(toDecimetres)
}

function toLocalRing(coordinates) {
  return openRing(coordinates).map(toLocal)
}

function toLocalBoundary(positions) {
  return openRing(positions).map(position => toLocal(toLambert72(position)))
}

function toLocal([x, y]) {
  return [x - ORIGIN[0], y - ORIGIN[1]]
}

function toDecimetres(points) {
  return points.map(point => point.map(value => Math.round(value * 10)))
}

function median(values) {
  return values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]
}

function brightness([red, green, blue]) {
  return red + green + blue
}

/** JSON with every building on a line of its own, so that changes can be followed. */
function toLines(value) {
  return JSON.stringify(value).replace(/(\{"id":|"\w+":\[\[)/g, '\n$1')
}

async function fetchFeatures(layer) {
  const query = `service=WFS&request=GetFeature&version=2.0.0&outputFormat=application/json&srsName=EPSG:31370&typeNames=GRB:${layer}`
  const answers = await Promise.all(tiles.map(async ({ name, box }) => {
    const body = await download(`${SERVICES}/GRB/wfs?${query}&count=${MAX_FEATURES}&bbox=${box.join()},EPSG:31370`, `${name}-${layer}.json`)
    const { features } = JSON.parse(body.toString())
    if (features.length >= MAX_FEATURES) throw new Error(`${layer}: more features in a tile than one answer holds`)
    return features
  }))
  // Features on the edge of a tile are in several answers.
  return [...new Map(answers.flat().map(feature => [feature.id, feature])).values()]
}

async function fetchHeights(kind) {
  const query = `service=WCS&request=GetCoverage&version=2.0.1&coverageId=DHMVII_${kind}_1m&format=image/tiff`
  const combined = new Float32Array(width * height)
  await Promise.all(tiles.map(async (tile) => {
    const [left, bottom, right, top] = tile.box
    const subset = `subset=x(${left},${right})&subset=y(${bottom},${top})`
    const raster = readCoverage(await download(`${SERVICES}/DHMV/wcs?${query}&${subset}`, `${tile.name}-${kind}.tif`))
    placeTile(tile, raster, (column, row) => raster.values[row * raster.width + column], combined)
  }))
  return combined
}

/** The orthophoto, as a list of [red, green, blue] per cell. */
async function fetchPhoto() {
  const query = 'service=WMS&request=GetMap&version=1.1.1&layers=Ortho&styles=&srs=EPSG:31370&format=image/bmp'
  const combined = new Array(width * height)
  await Promise.all(tiles.map(async (tile) => {
    const [left, bottom, right, top] = tile.box
    const size = `width=${right - left}&height=${top - bottom}`
    const raster = readBmp(await download(`${SERVICES}/OMWRGBMRVL/wms?${query}&bbox=${tile.box.join()}&${size}`, `${tile.name}.bmp`))
    placeTile(tile, raster, raster.pixel, combined)
  }))
  return combined
}

/** The tiles lie on whole kilometres, so that they stay the same when the model grows. */
function listTiles() {
  const list = []
  const firstTile = value => Math.floor(value / TILE_SIZE) * TILE_SIZE
  for (let bottom = firstTile(ORIGIN[1] + south); bottom < ORIGIN[1] + north; bottom += TILE_SIZE) {
    for (let left = firstTile(ORIGIN[0] + west); left < ORIGIN[0] + west + width; left += TILE_SIZE) {
      const box = [left, bottom, left + TILE_SIZE, bottom + TILE_SIZE]
      list.push({ name: box.join('-'), box })
    }
  }
  return list
}

function placeTile({ name, box: [left, , , top] }, raster, valueAt, combined) {
  if (raster.width !== TILE_SIZE || raster.height !== TILE_SIZE) throw new Error(`${name}: unexpected raster size`)
  const firstColumn = left - ORIGIN[0] - west
  const firstRow = north - (top - ORIGIN[1])
  for (let row = Math.max(0, -firstRow); row < Math.min(TILE_SIZE, height - firstRow); row++) {
    for (let column = Math.max(0, -firstColumn); column < Math.min(TILE_SIZE, width - firstColumn); column++) {
      combined[(firstRow + row) * width + firstColumn + column] = valueAt(column, row)
    }
  }
}

/** Downloads are kept in the temp folder, so the fitting can be tuned without asking the server everything again. */
async function download(url, name) {
  const file = join(CACHE_DIR, name)
  const cached = await readFile(file).catch(() => undefined)
  if (cached) return cached
  const body = await inTurn(async () => {
    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`${name}: ${response.status} ${response.statusText}`)
    return Buffer.from(await response.arrayBuffer())
  })
  await mkdir(CACHE_DIR, { recursive: true })
  await writeFile(file, body)
  return body
}

async function inTurn(request) {
  if (running >= MAX_SIMULTANEOUS_REQUESTS) await new Promise(resolve => waiting.push(resolve))
  running++
  try {
    return await request()
  }
  finally {
    running--
    waiting.shift()?.()
  }
}
