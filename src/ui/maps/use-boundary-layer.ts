'use client'

import type L from 'leaflet'
import { useEffect } from 'react'
import type { Polyline } from '@/domains/quiz/domain'
import { createOfficialBoundary, createOfficialBoundaryLegend } from '@/ui/quiz/street-quiz/official-boundary'

/**
 * Draws the official boundary of Blaasveld underneath the pins, with its legend.
 * @param map - The Leaflet map.
 * @param boundary - The boundary as a closed ring, or nothing to leave it out.
 */
export const useBoundaryLayer = (map: L.Map | undefined, boundary: Polyline | undefined) => {
  useEffect(() => {
    if (!map || !boundary) {
      return
    }
    const line = createOfficialBoundary(boundary).addTo(map).bringToBack()
    const legend = createOfficialBoundaryLegend().addTo(map)
    return () => {
      line.remove()
      legend.remove()
    }
  }, [map, boundary])
}
