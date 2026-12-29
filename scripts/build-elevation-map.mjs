/**
 * Draws the elevation map: downloads the ground heights from the Digitaal Hoogtemodel Vlaanderen II
 * (DTM, 1 m) for a much wider area than Groot Blaasveld, so the relief of the
 * village can be compared with the land around it, and colours them from blue (0 m) to green (10 m,
 * or the highest point of Blaasveld if that is higher). Below 0 m is dark blue.
 *
 * Usage: node scripts/build-elevation-map.mjs
 *
 * All old maps on /kaarten can show exactly the area of this picture.
 *
 * The area and the boundary of Blaasveld come from the street map data: run fetch-streets.mjs first to
 * refresh those.
 *
 * Heights © Digitaal Vlaanderen. Boundary © OpenStreetMap contributors (ODbL).
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { STREET_MAPS } from '../src/domains/quiz/infrastructure/street-map.data.ts'

const HEIGHTS_URL = 'https://geo.api.vlaanderen.be/DHMV/wcs'
const IMAGE = new URL('../public/images/kaarten/hoogtekaart.webp', import.meta.url)
const DATA = new URL('../src/domains/cartography/infrastructure/elevation-map.data.ts', import.meta.url)

/** Size of a pixel in Web Mercator metres; about 5 m on the ground at this latitude. */
const PIXEL_SIZE = 8
/** Finer, about 1.9 m on the ground, to measure the lowest and highest point of Blaasveld. */
const VILLAGE_PIXEL_SIZE = 3
/** How many times as high as the map of Groot Blaasveld: 300% is added. */
const ENLARGEMENT = 4
/** From just west of Dendermonde to just east of Mechelen, in degrees. */
const [WEST, EAST] = [4.04, 4.54]
/** The server is asked for blocks of at most this many pixels wide and high. */
const BLOCK_SIZE = 2000
const PARALLEL_REQUESTS = 3
const REQUEST_TIMEOUT_MS = 90_000
const MIN_TOP_OF_SCALE = 10
const BELOW_ZERO = '#0a1a4f'
/** Evenly spread from 0 m to the top of the scale; turquoise in the middle keeps small differences visible. */
const RAMP = ['#1d4ed8', '#22b8cf', '#3fa82a']

const EARTH_RADIUS = 6_378_137
const toX = lng => lng * Math.PI / 180 * EARTH_RADIUS
const toY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * EARTH_RADIUS
const toLng = x => x / EARTH_RADIUS * 180 / Math.PI
const toLat = y => (2 * Math.atan(Math.exp(y / EARTH_RADIUS)) - Math.PI / 2) * 180 / Math.PI

const download = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

const project = ([lat, lng]) => [toX(lng), toY(lat)]

/** The smallest raster that covers a ring of positions, enlarged around its middle. */
const frameAround = (ring, pixelSize, enlargement = 1) => {
  const points = ring.map(project)
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  const stretch = (values) => {
    const [low, high] = [Math.min(...values), Math.max(...values)]
    const margin = (high - low) * (enlargement - 1) / 2
    return [Math.floor((low - margin) / pixelSize) * pixelSize, Math.ceil((high + margin) / pixelSize) * pixelSize]
  }
  const [[west, east], [south, north]] = [stretch(xs), stretch(ys)]
  return { west, south, east, north, pixelSize, width: (east - west) / pixelSize, height: (north - south) / pixelSize }
}

/** The heights of one block in metres TAW, row by row from the north-west. */
const fetchBlock = async ({ west, south, east, north, width, height }) => {
  const query = 'service=WCS&version=1.0.0&request=GetCoverage&coverage=DHMVII_DTM_1m&format=GeoTIFF&crs=EPSG:3857'
  const answer = await download(`${HEIGHTS_URL}?${query}&bbox=${west},${south},${east},${north}&width=${width}&height=${height}`)
  const start = answer.indexOf(Buffer.from('49492a00', 'hex'))
  if (start < 0) throw new Error(`No TIFF in the answer: ${answer.toString('utf8', 0, 300)}`)
  const { data, info } = await sharp(answer.subarray(start)).raw({ depth: 'float' }).toBuffer({ resolveWithObject: true })
  if (info.width !== width || info.height !== height) throw new Error('The raster has an unexpected size')
  // sharp repeats the single band for red, green and blue.
  return Float32Array.from({ length: width * height }, (_, index) => data.readFloatLE(index * info.channels * 4))
}

/** The heights of a whole raster, put together from blocks. */
const fetchHeights = async ({ west, north, width, height, pixelSize }) => {
  const heights = new Float32Array(width * height)
  const blocks = []
  for (let top = 0; top < height; top += BLOCK_SIZE) {
    for (let left = 0; left < width; left += BLOCK_SIZE) {
      blocks.push({ left, top, width: Math.min(BLOCK_SIZE, width - left), height: Math.min(BLOCK_SIZE, height - top) })
    }
  }
  const work = async () => {
    for (let block = blocks.shift(); block; block = blocks.shift()) {
      const [blockWest, blockNorth] = [west + block.left * pixelSize, north - block.top * pixelSize]
      const part = await fetchBlock({
        west: blockWest,
        north: blockNorth,
        east: blockWest + block.width * pixelSize,
        south: blockNorth - block.height * pixelSize,
        width: block.width,
        height: block.height,
      })
      for (let row = 0; row < block.height; row++) {
        heights.set(part.subarray(row * block.width, (row + 1) * block.width), (block.top + row) * width + block.left)
      }
    }
  }
  await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, work))
  return heights
}

/** Marks the pixels whose centre lies inside a closed ring. */
const maskOf = (ring, { west, north, width, height, pixelSize }) => {
  const points = ring.map(project)
  const segments = points.slice(1).map((end, index) => [...points[index], ...end])
  const inside = new Uint8Array(width * height)
  for (let row = 0; row < height; row++) {
    const y = north - (row + 0.5) * pixelSize
    const crossings = segments
      .filter(([, y1, , y2]) => (y1 > y) !== (y2 > y))
      .map(([x1, y1, x2, y2]) => (x1 + (y - y1) / (y2 - y1) * (x2 - x1) - west) / pixelSize - 0.5)
      .sort((a, b) => a - b)
    for (let pair = 0; pair + 1 < crossings.length; pair += 2) {
      inside.fill(1, row * width + Math.ceil(crossings[pair]), row * width + Math.floor(crossings[pair + 1]) + 1)
    }
  }
  return inside
}

const channelsOf = hex => [1, 3, 5].map(at => Number.parseInt(hex.slice(at, at + 2), 16))
const belowZero = channelsOf(BELOW_ZERO)
const ramp = RAMP.map(channelsOf)

/** Ground above the top of the scale, outside Blaasveld, keeps the last colour. */
const colourOf = (metres, top) => {
  if (metres < 0) return belowZero
  const position = Math.min(metres / top, 1) * (ramp.length - 1)
  const step = Math.min(Math.floor(position), ramp.length - 2)
  return ramp[step].map((channel, index) => Math.round(channel + (ramp[step + 1][index] - channel) * (position - step)))
}

const rangeOf = (heights) => {
  let [lowest, highest] = [Infinity, -Infinity]
  for (const metres of heights) {
    lowest = Math.min(lowest, metres)
    highest = Math.max(highest, metres)
  }
  return { lowest, highest }
}

const { boundary } = STREET_MAPS.blaasveld
const villageFrame = frameAround(boundary, VILLAGE_PIXEL_SIZE)
const villageHeights = await fetchHeights(villageFrame)
const inside = maskOf(boundary, villageFrame)
const village = rangeOf(villageHeights.filter((_, index) => inside[index]))

/**
 * The range without the most extreme 0.01% on either side: the wide area has a few spots that are not ground,
 * such as one of 252 m where the land around it lies at about 30 m.
 */
const typicalRangeOf = (heights) => {
  const sorted = Float32Array.from(heights).sort()
  const skipped = Math.floor(sorted.length * 0.0001)
  return { lowest: sorted[skipped], highest: sorted[sorted.length - 1 - skipped] }
}

/** The same raster from one meridian to another. */
const between = (frame, westLng, eastLng) => {
  const west = Math.floor(toX(westLng) / frame.pixelSize) * frame.pixelSize
  const east = Math.ceil(toX(eastLng) / frame.pixelSize) * frame.pixelSize
  return { ...frame, west, east, width: (east - west) / frame.pixelSize }
}

const frame = between(frameAround(STREET_MAPS['groot-blaasveld'].surroundings.extent, PIXEL_SIZE, ENLARGEMENT), WEST, EAST)
const heights = await fetchHeights(frame)
const area = typicalRangeOf(heights)
if (Math.min(village.lowest, rangeOf(heights).lowest) < -100) throw new Error('There are gaps in the heights')
const top = Math.max(MIN_TOP_OF_SCALE, village.highest)

const pixels = Buffer.alloc(heights.length * 3)
heights.forEach((metres, index) => pixels.set(colourOf(metres, top), index * 3))
await mkdir(new URL('.', IMAGE), { recursive: true })
const { size } = await sharp(pixels, { raw: { width: frame.width, height: frame.height, channels: 3 } })
  .webp({ quality: 95, smartSubsample: true })
  .toFile(fileURLToPath(IMAGE))

const degrees = value => Number(value.toFixed(6))
const metres = value => Number(value.toFixed(1))
await writeFile(DATA, `// Generated by scripts/build-elevation-map.mjs. Do not edit by hand.
import type { ElevationImage } from '../domain'

export const ELEVATION_IMAGE: ElevationImage = {
  url: '/images/kaarten/hoogtekaart.webp',
  attribution: 'Hoogtes &copy; <a href="https://www.vlaanderen.be/digitaal-vlaanderen">Digitaal Vlaanderen</a>',
  bounds: { south: ${degrees(toLat(frame.south))}, west: ${degrees(toLng(frame.west))}, north: ${degrees(toLat(frame.north))}, east: ${degrees(toLng(frame.east))} },
  scale: {
    village: { lowest: ${metres(village.lowest)}, highest: ${metres(village.highest)} },
    area: { lowest: ${metres(area.lowest)}, highest: ${metres(area.highest)} },
    top: ${metres(top)},
    belowZero: '${BELOW_ZERO}',
    ramp: [${RAMP.map(colour => `'${colour}'`).join(', ')}],
  },
}
`)
console.log(`${frame.width} × ${frame.height} px, ${Math.round(size / 1024)} kB, Blaasveld ${metres(village.lowest)} to ${metres(village.highest)} m, whole area ${metres(area.lowest)} to ${metres(area.highest)} m`)
const share = test => `${(heights.filter(test).length / heights.length * 100).toFixed(2)}%`
console.log(`${share(value => value < 0)} below 0 m, ${share(value => value > top)} above the top of the scale`)
