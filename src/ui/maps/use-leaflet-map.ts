'use client'

import L from 'leaflet'
import { useCallback, useState } from 'react'
import type { TileSource } from '@/domains/cartography/domain'
import { VILLAGE_CENTRE } from '@/domains/shared/domain'

const INITIAL_ZOOM = 15
const MAX_ZOOM = 19

const createMap = (node: HTMLElement, base: TileSource) => {
  const map = L.map(node, { center: [VILLAGE_CENTRE.lat, VILLAGE_CENTRE.lng], zoom: INITIAL_ZOOM, maxZoom: MAX_ZOOM, scrollWheelZoom: false })
  L.tileLayer(base.urlTemplate, { attribution: base.attribution, maxNativeZoom: base.maxNativeZoom, maxZoom: MAX_ZOOM }).addTo(map)
  return map
}

/**
 * Creates a Leaflet map on the element the returned ref is attached to.
 * @param base - The tiles of the present-day base map.
 */
export const useLeafletMap = (base: TileSource) => {
  const [map, setMap] = useState<L.Map>()
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) {
      return
    }
    const instance = createMap(node, base)
    setMap(instance)
    return () => {
      instance.remove()
      setMap(undefined)
    }
  }, [base])
  return { map, containerRef }
}
