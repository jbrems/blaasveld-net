import type { MapPoint, Polyline, StreetMap } from '@/domains/quiz/domain'
import { BRICK, INK, PAPER, WATER } from './image-colours'

const MARGIN = 8

/**
 * The official boundary of Blaasveld, with its streets and water inside.
 */
export function VillageOutline({ streetMap, height }: { streetMap: StreetMap, height: number }) {
  const { project, width } = projectionFor(streetMap.boundary, height)
  const toPath = (line: Polyline) => `M${line.map(project).join(' L')}`
  const boundary = `${toPath(streetMap.boundary)} Z`
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={boundary} fill={PAPER} />
      {/* Not clipped on purpose: the Hazewinkel rowing lake runs on beyond the boundary. */}
      <path d={streetMap.water.map(ring => `${toPath(ring)} Z`).join(' ')} fill={WATER} />
      <path d={streetMap.waterways.map(toPath).join(' ')} fill="none" stroke={WATER} strokeWidth="1.5" />
      <path d={streetMap.streets.flatMap(street => street.lines.map(toPath)).join(' ')} fill="none" stroke={INK} strokeOpacity="0.75" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={boundary} fill="none" stroke={BRICK} strokeWidth="6" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Fits the boundary in the given height. At this scale a flat projection is precise enough.
 */
function projectionFor(boundary: Polyline, height: number) {
  const latitudes = boundary.map(([lat]) => lat)
  const longitudes = boundary.map(([, lng]) => lng)
  const north = Math.max(...latitudes)
  const west = Math.min(...longitudes)
  const scale = (height - 2 * MARGIN) / (north - Math.min(...latitudes))
  // A degree of longitude is shorter than a degree of latitude this far north.
  const longitudeScale = scale * Math.cos(north * Math.PI / 180)
  return {
    width: Math.ceil((Math.max(...longitudes) - west) * longitudeScale + 2 * MARGIN),
    project: ([lat, lng]: MapPoint) => `${(MARGIN + (lng - west) * longitudeScale).toFixed(1)},${(MARGIN + (north - lat) * scale).toFixed(1)}`,
  }
}
