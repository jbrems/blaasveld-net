'use client'

import 'leaflet/dist/leaflet.css'
import type { MapImagery, PlacedLandmark, TileSource } from '@/domains/cartography/domain'
import type { MentionTarget } from '@/domains/people/domain'
import { COPY } from '@/ui/copy'
import { useFocusedLandmark } from './use-focused-landmark'
import { useLandmarkLayer } from './use-landmark-layer'
import { useLeafletMap } from './use-leaflet-map'
import { useOverlayLayer } from './use-overlay-layer'

export interface LeafletCanvasProps {
  base: TileSource
  overlay?: MapImagery
  opacity: number
  landmarks: readonly PlacedLandmark[]
  focusedId?: string
  onSelect: (id: string) => void
  /** People whose names link to their pages in the landmark popups. */
  targets: readonly MentionTarget[]
}

/**
 * The interactive map: present-day base, optional historical overlay and landmark markers.
 */
export function LeafletCanvas({ base, overlay, opacity, landmarks, focusedId, onSelect, targets }: LeafletCanvasProps) {
  const { map, containerRef } = useLeafletMap(base)
  useOverlayLayer(map, overlay, opacity)
  const markers = useLandmarkLayer(map, landmarks, onSelect, targets)
  useFocusedLandmark(map, markers, focusedId)
  return <div ref={containerRef} className="size-full" role="application" aria-label={COPY.maps.mapLabel} />
}
