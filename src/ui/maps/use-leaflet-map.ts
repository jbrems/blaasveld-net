'use client'

import L from 'leaflet'
import { useCallback, useEffect, useState } from 'react'
import type { Bounds, TileSource } from '@/domains/cartography/domain'
import { VILLAGE_CENTRE } from '@/domains/shared/domain'

const INITIAL_ZOOM = 15
const MAX_ZOOM = 19

const createMap = (node: HTMLElement, base: TileSource) => {
  const map = L.map(node, {
    center: [VILLAGE_CENTRE.lat, VILLAGE_CENTRE.lng],
    zoom: INITIAL_ZOOM,
    maxZoom: MAX_ZOOM,
    maxBoundsViscosity: 1,
    scrollWheelZoom: false,
  })
  L.tileLayer(base.urlTemplate, { attribution: base.attribution, maxNativeZoom: base.maxNativeZoom, maxZoom: MAX_ZOOM }).addTo(map)
  return map
}

/** Leaflet never answers with less than the current minimum zoom, so that is set aside while it calculates. */
const widestZoom = (map: L.Map, bounds: L.LatLngBounds) => {
  const { minZoom } = map.options
  map.options.minZoom = 0
  const zoom = map.getBoundsZoom(bounds, true)
  map.options.minZoom = minZoom
  return zoom
}

/**
 * Keeps the map within an area, moving it there at once if it shows more or something else.
 * @returns A function that stops adjusting the zoom to the size of the map.
 */
const limitMap = (map: L.Map, { south, west, north, east }: Bounds) => {
  const maxBounds = L.latLngBounds([south, west], [north, east])
  // Zoomed out as far as possible, the map still lies within the limits. That depends on its size on the page.
  const limitZoom = () => map.setMinZoom(widestZoom(map, maxBounds))
  map.options.maxBounds = maxBounds
  map.setView(map.getCenter(), Math.max(map.getZoom(), widestZoom(map, maxBounds)), { animate: false })
  limitZoom()
  map.setMaxBounds(maxBounds)
  map.on('resize', limitZoom)
  return () => {
    map.off('resize', limitZoom)
  }
}

/**
 * Creates a Leaflet map on the element the returned ref is attached to.
 * @param base - The tiles of the present-day base map.
 * @param limits - The area the map can show; it may change while the map is open.
 */
export const useLeafletMap = (base: TileSource, limits: Bounds) => {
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

  useEffect(() => map && limitMap(map, limits), [map, limits])

  return { map, containerRef }
}
