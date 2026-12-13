import { BRICK, INK, LAND, ROAD, WATER, WATER_DARK } from '../../maps/reconstruction/palette'
import {
  AREAS, BOUNDS, CANAL, LANDSCAPE_LABELS, RIVERS, ROAD_LABELS, ROAD_ON_FERRARIS, ROAD_PRESUMED, VILLAGES,
  type LatLng, type Village,
} from './road-map.data'

const FONT = 'Fraunces Variable, Georgia, serif'
const ROAD_FILL = '#f7f0df'
const METERS_PER_DEGREE_LAT = 111_200
const METERS_PER_DEGREE_LNG = 69_960

export const ROAD_MAP_WIDTH = 1200
const UNITS_PER_METER = ROAD_MAP_WIDTH / ((BOUNDS.east - BOUNDS.west) * METERS_PER_DEGREE_LNG)
export const ROAD_MAP_HEIGHT = Math.round((BOUNDS.north - BOUNDS.south) * METERS_PER_DEGREE_LAT * UNITS_PER_METER)

/**
 * Draws the old road Mechelen – Dendermonde as inline SVG markup, in the style of the reconstructed maps.
 * @param title - Accessible title of the drawing.
 */
export function renderRoadMapSvg(title: string) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ROAD_MAP_WIDTH} ${ROAD_MAP_HEIGHT}" role="img">`,
    `<title>${escapeXml(title)}</title>`,
    `<rect width="${ROAD_MAP_WIDTH}" height="${ROAD_MAP_HEIGHT}" fill="${LAND}"/>`,
    ...AREAS.map(area => `<path d="${pathOf(blob(area.center, area.radii, area.seed))} Z" fill="${area.fill}" opacity="0.75"/>`),
    ...RIVERS.map(river => strokedPath(river.points, WATER, river.width)),
    strokedPath(CANAL, WATER_DARK, 4.5, 'stroke-linecap="butt"'),
    strokedPath(CANAL, WATER, 2.5, 'stroke-linecap="butt"'),
    strokedPath(ROAD_PRESUMED, ROAD, 4, 'stroke-dasharray="8 6"'),
    strokedPath(ROAD_ON_FERRARIS, ROAD, 7.5),
    strokedPath(ROAD_ON_FERRARIS, ROAD_FILL, 4),
    ...ROAD_LABELS.map(renderRoadLabel),
    ...LANDSCAPE_LABELS.map(label =>
      haloText(label.text, x(label.at[1]), y(label.at[0]), `text-anchor="${label.anchor ?? 'middle'}" font-size="13" font-style="italic" fill="${WATER_DARK}"`)),
    ...VILLAGES.map(renderVillage),
    renderCompass(),
    renderScaleBar(),
    '</svg>',
  ].join('')
}

function x(lng: number) {
  return (lng - BOUNDS.west) * METERS_PER_DEGREE_LNG * UNITS_PER_METER
}

function y(lat: number) {
  return (BOUNDS.north - lat) * METERS_PER_DEGREE_LAT * UNITS_PER_METER
}

function pathOf(points: readonly LatLng[]) {
  return points.map(([lat, lng], index) => `${index ? 'L' : 'M'}${x(lng).toFixed(1)} ${y(lat).toFixed(1)}`).join(' ')
}

function strokedPath(points: readonly LatLng[], color: string, width: number, extra = 'stroke-linecap="round"') {
  return `<path d="${pathOf(points)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" ${extra}/>`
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

function renderVillage({ name, at: [lat, lng], size = 'village', labelOffset: [dx, dy] }: Village) {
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

function renderRoadLabel({ lines, at: [lat, lng], offsetY }: typeof ROAD_LABELS[number]) {
  const lineHeight = 15
  const top = y(lat) + offsetY - (lines.length - 1) * lineHeight / 2
  return lines
    .map((line, index) => haloText(line, x(lng), top + index * lineHeight, `text-anchor="middle" font-size="12" font-style="italic" fill="${BRICK}"`))
    .join('')
}

function renderCompass() {
  const cx = ROAD_MAP_WIDTH - 46
  const cy = 52
  return `<path d="M${cx} ${cy - 22} L${cx + 8} ${cy + 6} L${cx} ${cy} L${cx - 8} ${cy + 6} Z" fill="${INK}" stroke="${INK}" stroke-width="1.2"/>`
    + haloText('N', cx, cy - 27, `text-anchor="middle" font-size="14" font-weight="700" fill="${INK}"`)
}

function renderScaleBar() {
  const length = 5000 * UNITS_PER_METER
  const left = ROAD_MAP_WIDTH - 40 - length
  const top = ROAD_MAP_HEIGHT - 26
  return `<g font-family="${FONT}" font-size="11" fill="${INK}">`
    + `<rect x="${left}" y="${top}" width="${length / 2}" height="5" fill="${INK}"/>`
    + `<rect x="${left + length / 2}" y="${top}" width="${length / 2}" height="5" fill="${LAND}" stroke="${INK}" stroke-width="1"/>`
    + `<text x="${left}" y="${top - 5}" text-anchor="middle">0</text><text x="${left + length}" y="${top - 5}" text-anchor="middle">5 km</text></g>`
}
