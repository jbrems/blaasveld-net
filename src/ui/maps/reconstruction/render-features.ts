import type { MapFeature } from '@/domains/cartography/domain'
import { AREA_FILLS, INK, LINE_STROKES, WATER_DARK } from './palette'
import { toSvgPoints, type Projection } from './projection'
import { renderSymbol } from './symbols'

/**
 * How large symbols and labels are drawn relative to the landscape.
 */
export interface FeatureScale {
  readonly symbols: number
  readonly labelSize: number
}

type Feature<Type extends MapFeature['type']> = Extract<MapFeature, { type: Type }>

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const renderArea = (feature: Feature<'area'>, projection: Projection, prefix: string) => {
  const { fill, pattern } = AREA_FILLS[feature.style]
  const points = toSvgPoints(projection, feature.points)
  const base = `<polygon points="${points}" fill="${fill}" stroke="${feature.style === 'moat' ? WATER_DARK : 'none'}" stroke-width="1"/>`
  return pattern ? `${base}<polygon points="${points}" fill="url(#${prefix}-${pattern})"/>` : base
}

const polyline = (points: string, color: string, width: number, dash?: string) =>
  `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${width.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`

const renderLine = (feature: Feature<'line'>, projection: Projection) => {
  const stroke = LINE_STROKES[feature.style]
  const points = toSvgPoints(projection, feature.points)
  const width = Math.max(1, stroke.widthMeters * projection.unitsPerMeter)
  const casing = stroke.casing ? polyline(points, stroke.casing, width * 1.7) : ''
  return casing + polyline(points, stroke.color, width, stroke.dash)
}

const labelStyle = (emphasis: Feature<'label'>['emphasis'], size: number) => {
  if (emphasis === 'large') {
    return `font-size="${size * 1.5}" font-weight="700" fill="${INK}"`
  }
  return emphasis === 'water'
    ? `font-size="${size}" font-style="italic" fill="${WATER_DARK}"`
    : `font-size="${size}" fill="${INK}" opacity="0.8"`
}

const renderLabel = (feature: Feature<'label'>, projection: Projection, scale: FeatureScale) =>
  `<text x="${projection.x(feature.position.lng).toFixed(1)}" y="${projection.y(feature.position.lat).toFixed(1)}" text-anchor="middle" font-family="Fraunces Variable, Georgia, serif" paint-order="stroke" stroke="#f1e7cf" stroke-width="${scale.labelSize / 4}" ${labelStyle(feature.emphasis, scale.labelSize)}>${escapeXml(feature.text)}</text>`

/**
 * Draws one feature of a reconstruction as SVG markup.
 * @param feature - The feature.
 * @param projection - Maps coordinates onto the drawing.
 * @param scale - Size of symbols and labels.
 * @param prefix - Unique id prefix for patterns.
 */
export const renderFeature = (feature: MapFeature, projection: Projection, scale: FeatureScale, prefix: string) => {
  switch (feature.type) {
  case 'area':
    return renderArea(feature, projection, prefix)
  case 'line':
    return renderLine(feature, projection)
  case 'symbol':
    return renderSymbol(feature.symbol, projection.x(feature.position.lng), projection.y(feature.position.lat), projection.unitsPerMeter, scale.symbols)
  case 'label':
    return renderLabel(feature, projection, scale)
  }
}
