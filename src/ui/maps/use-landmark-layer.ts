'use client'

import L from 'leaflet'
import { useEffect, useRef, type RefObject } from 'react'
import type { PlacedLandmark } from '@/domains/cartography/domain'
import type { MentionTarget } from '@/domains/people/domain'
import { createLandmarkPopup } from './landmark-popup'
import { markerStyleFor } from './landmark-style'

type MarkerIndex = Map<string, L.CircleMarker>

const createMarker = (placed: PlacedLandmark, onSelect: (id: string) => void, targets: readonly MentionTarget[]) =>
  L.circleMarker([placed.landmark.position.lat, placed.landmark.position.lng], markerStyleFor(placed.status))
    .bindPopup(() => createLandmarkPopup(placed, targets))
    .bindTooltip(placed.landmark.name)
    .on('click', () => onSelect(placed.landmark.id))

/**
 * Draws the landmarks of the current map as markers.
 * @param map - The Leaflet map.
 * @param landmarks - The landmarks to draw.
 * @param onSelect - Called with the landmark id when a marker is clicked.
 * @param targets - People whose names link to their pages in the popups.
 */
export const useLandmarkLayer = (
  map: L.Map | undefined,
  landmarks: readonly PlacedLandmark[],
  onSelect: (id: string) => void,
  targets: readonly MentionTarget[],
): RefObject<MarkerIndex> => {
  const markers = useRef<MarkerIndex>(new Map())

  useEffect(() => {
    if (!map) {
      return
    }
    const index = markers.current
    const group = L.layerGroup().addTo(map)
    landmarks.forEach(placed => index.set(placed.landmark.id, createMarker(placed, onSelect, targets).addTo(group)))
    return () => {
      group.remove()
      index.clear()
    }
  }, [map, landmarks, onSelect, targets])

  return markers
}
