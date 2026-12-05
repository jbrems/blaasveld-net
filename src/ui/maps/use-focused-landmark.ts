'use client'

import type L from 'leaflet'
import { useEffect, type RefObject } from 'react'

const FOCUS_ZOOM = 17

/**
 * Flies to the focused landmark and opens its popup.
 * @param map - The Leaflet map.
 * @param markers - Markers indexed by landmark id.
 * @param focusedId - The landmark to focus, if any.
 */
export const useFocusedLandmark = (
  map: L.Map | undefined,
  markers: RefObject<Map<string, L.CircleMarker>>,
  focusedId: string | undefined,
) => {
  useEffect(() => {
    const marker = focusedId ? markers.current.get(focusedId) : undefined
    if (!map || !marker) {
      return
    }
    map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), FOCUS_ZOOM), { duration: 0.8 })
    marker.openPopup()
  }, [map, markers, focusedId])
}
