'use client'

import type L from 'leaflet'
import { useEffect, useRef } from 'react'
import type { MapImagery } from '@/domains/cartography/domain'
import { createOverlayLayer } from './overlay-layers'

/**
 * Lays a historical or reconstructed map over the base map, with adjustable opacity.
 * @param map - The Leaflet map.
 * @param overlay - The imagery of the selected map, or nothing for the present day.
 * @param opacity - Opacity between 0 and 1.
 */
export const useOverlayLayer = (map: L.Map | undefined, overlay: MapImagery | undefined, opacity: number) => {
  const layerRef = useRef<L.TileLayer | L.SVGOverlay>(undefined)
  const opacityRef = useRef(opacity)

  useEffect(() => {
    opacityRef.current = opacity
    layerRef.current?.setOpacity(opacity)
  }, [opacity])

  useEffect(() => {
    if (!map || !overlay) {
      return
    }
    const layer = createOverlayLayer(overlay, opacityRef.current).addTo(map)
    layerRef.current = layer
    return () => {
      layer.remove()
      layerRef.current = undefined
    }
  }, [map, overlay])
}
