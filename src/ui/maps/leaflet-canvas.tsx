'use client'

import 'leaflet/dist/leaflet.css'
import type { Bounds, TileSource } from '@/domains/cartography/domain'
import type { NamedPlace } from '@/domains/places/domain'
import type { Polyline } from '@/domains/quiz/domain'
import type { Place } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'
import type { OverlayImagery } from './overlay-layers'
import { useBoundaryLayer } from './use-boundary-layer'
import { useLeafletMap } from './use-leaflet-map'
import { useOverlayLayer } from './use-overlay-layer'
import { usePlacePins, useTownPins } from './use-place-pins'

export interface LeafletCanvasProps {
  base: TileSource
  /** The map cannot be panned or zoomed out beyond this area. */
  limits: Bounds
  overlay?: OverlayImagery
  opacity: number
  /** The official boundary of Blaasveld. */
  boundary?: Polyline
  /** The places with a pin. */
  places: readonly NamedPlace[]
  /** Towns outside the village with a pin, but without a story. */
  towns: readonly Place[]
}

/**
 * The interactive map: present-day base, optional historical overlay and pins.
 */
export function LeafletCanvas({ base, limits, overlay, opacity, boundary, places, towns }: LeafletCanvasProps) {
  const { map, containerRef } = useLeafletMap(base, limits)
  useOverlayLayer(map, overlay, opacity)
  useBoundaryLayer(map, boundary)
  usePlacePins(map, places)
  useTownPins(map, towns)
  return <div ref={containerRef} className="size-full" role="application" aria-label={COPY.maps.mapLabel} />
}
