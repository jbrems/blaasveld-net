import { BRICK, INK, LAND, ROAD, WATER, WATER_DARK } from '../../maps/reconstruction/palette'
import {
  AREAS, BOUNDS, CANAL, FERRARIS_BOUNDS, LANDSCAPE_LABELS, RIVERS, ROAD_LABELS, ROAD_ON_FERRARIS, ROAD_PRESUMED, VILLAGES,
  type Bounds, type LatLng, type Village,
} from './road-map.data'

const FONT = 'Fraunces Variable, Georgia, serif'
const ROAD_FILL = '#f7f0df'
const METERS_PER_DEGREE_LAT = 111_200
const METERS_PER_DEGREE_LNG = 69_960

export type RoadMapView = {
  bounds: Bounds
  // Width of the drawing in SVG units: a smaller width draws labels and symbols relatively larger.
  width: number
  scaleBarKm: number
  showPresumedRoad: boolean
}

export const FULL_ROAD_VIEW: RoadMapView = { bounds: BOUNDS, width: 1200, scaleBarKm: 5, showPresumedRoad: true }

// Small enough to stay readable on a phone without scrolling sideways.
export const FERRARIS_ROAD_VIEW: RoadMapView = { bounds: FERRARIS_BOUNDS, width: 400, scaleBarKm: 2, showPresumedRoad: false }

type Projection = {
  width: number
  height: number
  unitsPerMeter: number
  x: (lng: number) => number
  y: (lat: number) => number
}

/**
 * Draws the old road Mechelen – Dendermonde as inline SVG markup, in the style of the reconstructed maps.
 * @param title - Accessible title of the drawing.
 */
export function renderRoadMapSvg(title: string, view: RoadMapView) {
  const projection = createProjection(view)
  const { width, height, x, y } = projection
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img">`,
    `<title>${escapeXml(title)}</title>`,
    `<rect width="${width}" height="${height}" fill="${LAND}"/>`,
    ...AREAS.map(area => `<path d="${pathOf(projection, blob(area.center, area.radii, area.seed))} Z" fill="${area.fill}" opacity="0.75"/>`),
    ...RIVERS.map(river => strokedPath(projection, river.points, WATER, river.width)),
    strokedPath(projection, CANAL, WATER_DARK, 4.5, 'stroke-linecap="butt"'),
    strokedPath(projection, CANAL, WATER, 2.5, 'stroke-linecap="butt"'),
    view.showPresumedRoad ? strokedPath(projection, ROAD_PRESUMED, ROAD, 4, 'stroke-dasharray="8 6"') : '',
    strokedPath(projection, ROAD_ON_FERRARIS, ROAD, 7.5),
    strokedPath(projection, ROAD_ON_FERRARIS, ROAD_FILL, 4),
    ...ROAD_LABELS.map(label => renderRoadLabel(projection, label)),
    ...LANDSCAPE_LABELS
      .filter(label => isInside(view.bounds, label.at))
      .map(label =>
        haloText(label.text, x(label.at[1]), y(label.at[0]), `text-anchor="${label.anchor ?? 'middle'}" font-size="13" font-style="italic" fill="${WATER_DARK}"`)),
    ...VILLAGES.filter(village => isVillageVisible(projection, view.bounds, village)).map(village => renderVillage(projection, village)),
    renderCompass(projection),
    renderScaleBar(projection, view.scaleBarKm),
    '</svg>',
  ].join('')
}

/**
 * Height of the drawing for a view, so the page can reserve its space before the SVG is laid out.
 */
export function roadMapHeight(view: RoadMapView) {
  return createProjection(view).height
}

function createProjection({ bounds, width }: RoadMapView): Projection {
  const unitsPerMeter = width / ((bounds.east - bounds.west) * METERS_PER_DEGREE_LNG)
  return {
    width,
    height: Math.round((bounds.north - bounds.south) * METERS_PER_DEGREE_LAT * unitsPerMeter),
    unitsPerMeter,
    x: lng => (lng - bounds.west) * METERS_PER_DEGREE_LNG * unitsPerMeter,
    y: lat => (bounds.north - lat) * METERS_PER_DEGREE_LAT * unitsPerMeter,
  }
}

function isInside(bounds: Bounds, [lat, lng]: LatLng) {
  return lat >= bounds.south && lat <= bounds.north && lng >= bounds.west && lng <= bounds.east
}

// A village just inside the edge would have its name cut off, so leave it out.
function isVillageVisible({ height, y }: Projection, bounds: Bounds, village: Village) {
  if (!isInside(bounds, village.at)) return false
  const labelY = y(village.at[0]) + village.labelOffset[1]
  return labelY > 12 && labelY < height - 4
}

function pathOf({ x, y }: Projection, points: readonly LatLng[]) {
  return points.map(([lat, lng], index) => `${index ? 'L' : 'M'}${x(lng).toFixed(1)} ${y(lat).toFixed(1)}`).join(' ')
}

function strokedPath(projection: Projection, points: readonly LatLng[], color: string, width: number, extra = 'stroke-linecap="round"') {
  return `<path d="${pathOf(projection, points)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" ${extra}/>`
}

/**
 * A slightly irregular oval, to draw marshes, forests and heaths.
 */
function blob([lat, lng]: LatLng, [northSouthMeters, eastWestMeters]: readonly [number, number], seed: number): LatLng[] {
  return Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2
    const wobble = 1 + 0.14 * Math.sin(angle * 3 + seed) + 0.07 * Math.cos(angle * 5 + seed * 2)
    return [
      lat + Math.sin(angle) * northSouthMeters * wobble / METERS_PER_DEGREE_LAT,
      lng + Math.cos(angle) * eastWestMeters * wobble / METERS_PER_DEGREE_LNG,
    ] as const
  })
}

function escapeXml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function haloText(content: string, textX: number, textY: number, attributes: string) {
  return `<text x="${textX.toFixed(1)}" y="${textY.toFixed(1)}" font-family="${FONT}" paint-order="stroke" stroke="${LAND}" stroke-width="3.5" stroke-linejoin="round" ${attributes}>${escapeXml(content)}</text>`
}

function church(cx: number, cy: number, size: number) {
  const stroke = `stroke="${INK}" stroke-width="${size / 14}"`
  return `<rect x="${cx - size / 2}" y="${cy - size / 5}" width="${size * 0.75}" height="${size / 2}" fill="${BRICK}" ${stroke}/>`
    + `<rect x="${cx + size / 4}" y="${cy - size / 1.6}" width="${size / 4}" height="${size * 0.92}" fill="${BRICK}" ${stroke}/>`
    + `<path d="M${cx + size * 0.375} ${cy - size / 1.6} v${-size / 3} M${cx + size * 0.27} ${cy - size * 0.8} h${size / 5}" ${stroke}/>`
}

function renderVillage({ x, y }: Projection, { name, at: [lat, lng], size = 'village', labelOffset: [dx, dy] }: Village) {
  const cx = x(lng)
  const cy = y(lat)
  const labelX = cx + dx
  const labelY = cy + dy
  if (size === 'city') {
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="15" fill="#e8d3b6" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 2"/>`
      + church(cx - 2, cy + 2, 16)
      + haloText(name, labelX, labelY, `text-anchor="middle" font-size="19" font-weight="700" fill="${INK}"`)
  }
  if (size === 'focus') {
    return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="17" fill="${BRICK}" opacity="0.18"/>`
      + church(cx, cy + 2, 14)
      + haloText(name, labelX, labelY, `text-anchor="middle" font-size="20" font-weight="700" fill="${BRICK}"`)
  }
  return church(cx, cy + 2, 10) + haloText(name, labelX, labelY, `text-anchor="middle" font-size="12.5" fill="${INK}" opacity="0.85"`)
}

function renderRoadLabel({ x, y }: Projection, { lines, at: [lat, lng], offsetY }: typeof ROAD_LABELS[number]) {
  const lineHeight = 15
  const top = y(lat) + offsetY - (lines.length - 1) * lineHeight / 2
  return lines
    .map((line, index) => haloText(line, x(lng), top + index * lineHeight, `text-anchor="middle" font-size="12" font-style="italic" fill="${BRICK}"`))
    .join('')
}

function renderCompass({ width }: Projection) {
  const cx = width - 46
  const cy = 52
  return `<path d="M${cx} ${cy - 22} L${cx + 8} ${cy + 6} L${cx} ${cy} L${cx - 8} ${cy + 6} Z" fill="${INK}" stroke="${INK}" stroke-width="1.2"/>`
    + haloText('N', cx, cy - 27, `text-anchor="middle" font-size="14" font-weight="700" fill="${INK}"`)
}

function renderScaleBar({ width, height, unitsPerMeter }: Projection, kilometers: number) {
  const length = kilometers * 1000 * unitsPerMeter
  const left = width - 40 - length
  const top = height - 26
  return `<g font-family="${FONT}" font-size="11" fill="${INK}">`
    + `<rect x="${left}" y="${top}" width="${length / 2}" height="5" fill="${INK}"/>`
    + `<rect x="${left + length / 2}" y="${top}" width="${length / 2}" height="5" fill="${LAND}" stroke="${INK}" stroke-width="1"/>`
    + `<text x="${left}" y="${top - 5}" text-anchor="middle">0</text><text x="${left + length}" y="${top - 5}" text-anchor="middle">${kilometers} km</text></g>`
}
