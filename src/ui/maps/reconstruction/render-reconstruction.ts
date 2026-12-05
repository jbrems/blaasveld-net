import type { Reconstruction } from '@/domains/cartography/domain'
import type { Coordinates } from '@/domains/shared/domain'
import { renderPatterns } from './defs'
import { BRICK, INK, LAND } from './palette'
import { createProjection, type Projection } from './projection'
import { renderFeature, type FeatureScale } from './render-features'

/**
 * A window onto part of the drawing, in meters around a point.
 */
export interface Crop {
  readonly center: Coordinates
  readonly widthMeters: number
  readonly heightMeters: number
}

export interface RenderOptions {
  readonly idPrefix: string
  readonly title: string
  readonly scale: FeatureScale
  readonly crop?: Crop
  readonly marker?: Coordinates
}

const viewBoxFor = (projection: Projection, crop?: Crop) => {
  if (!crop) {
    return `0 0 ${projection.width} ${projection.height.toFixed(1)}`
  }
  const width = crop.widthMeters * projection.unitsPerMeter
  const height = crop.heightMeters * projection.unitsPerMeter
  const x = projection.x(crop.center.lng) - width / 2
  const y = projection.y(crop.center.lat) - height / 2
  return `${x.toFixed(1)} ${y.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`
}

const renderMarker = (projection: Projection, position: Coordinates, size: number) => {
  const x = projection.x(position.lng)
  const y = projection.y(position.lat)
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${size * 1.6}" fill="${BRICK}" opacity="0.2"/><path d="M0 0 C${-size} ${-size * 1.2} ${-size} ${-size * 2.4} 0 ${-size * 2.4} C${size} ${-size * 2.4} ${size} ${-size * 1.2} 0 0 Z" fill="${BRICK}" stroke="${INK}" stroke-width="${size / 6}"/><circle cy="${-size * 1.7}" r="${size / 2.8}" fill="#f6f0e4"/></g>`
}

/**
 * Renders a reconstructed map as a standalone SVG document. Pure string building, so it runs on the
 * server for inline mini maps and in the browser for the Leaflet overlay.
 * @param reconstruction - The map to draw.
 * @param options - Crop, marker, scale and accessibility title.
 */
export const renderReconstructionSvg = (reconstruction: Reconstruction, options: RenderOptions) => {
  const projection = createProjection(reconstruction.bounds)
  const features = reconstruction.features.map(feature => renderFeature(feature, projection, options.scale, options.idPrefix)).join('')
  const marker = options.marker ? renderMarker(projection, options.marker, options.scale.labelSize * 0.9) : ''
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBoxFor(projection, options.crop)}" preserveAspectRatio="${options.crop ? 'xMidYMid slice' : 'none'}" role="img">`,
    `<title>${options.title.replace(/[<&]/g, '')}</title>`,
    `<defs>${renderPatterns(options.idPrefix)}</defs>`,
    `<rect x="-5000" y="-5000" width="20000" height="20000" fill="${LAND}"/>`,
    features,
    marker,
    '</svg>',
  ].join('')
}
