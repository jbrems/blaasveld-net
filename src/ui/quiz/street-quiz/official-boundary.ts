import L from 'leaflet'
import type { Polyline } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { OFFICIAL_BOUNDARY_STYLE } from './map-style'

/**
 * Creates the line of the official boundary of Blaasveld.
 * @param boundary - The boundary, as a closed ring.
 * @param options - Leaflet options besides the style.
 */
export const createOfficialBoundary = (boundary: Polyline, options?: L.PolylineOptions) =>
  L.polyline(boundary as unknown as L.LatLngExpression[], { ...OFFICIAL_BOUNDARY_STYLE, ...options, interactive: false })

/**
 * Creates the legend that explains the line of the official boundary, in the one corner that every page leaves free.
 */
export const createOfficialBoundaryLegend = () => {
  const legend = new L.Control({ position: 'topright' })
  legend.onAdd = () => {
    // Taps pass through to the map underneath; Leaflet makes controls catch them by default.
    const element = L.DomUtil.create('div', 'pointer-events-none! flex items-center gap-2 rounded-full bg-parchment/90 px-3 py-1 text-xs text-ink shadow')
    const swatch = L.DomUtil.create('span', 'w-5 border-t-2', element)
    swatch.style.borderColor = OFFICIAL_BOUNDARY_STYLE.color ?? ''
    element.append(COPY.quiz.streets.officialBoundary)
    return element
  }
  return legend
}
