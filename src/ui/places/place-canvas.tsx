'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useEffectEvent, useState } from 'react'
import type { NamedPlace } from '@/domains/places/domain'
import type { StreetMap } from '@/domains/quiz/domain'
import { OUTSIDE_COLOUR } from '@/ui/quiz/street-quiz/map-style'
import { useQuizMap } from '@/ui/quiz/street-quiz/use-quiz-map'
import { placeStyle, type PlaceHighlight } from './place-style'

/** Close enough to see the place, far enough to see where it lies in the village. */
const FOCUS_ZOOM = 15.5

/**
 * A request to show part of the map. A new object moves the map again, even for the same place.
 */
export interface PlaceViewRequest {
  /** The place to zoom in on; none means all of Groot Blaasveld. */
  readonly placeId?: string
}

interface PlaceCanvasProps {
  streetMap: StreetMap
  places: readonly NamedPlace[]
  focusedId?: string
  hoveredId?: string
  view?: PlaceViewRequest
  onPick: (placeId: string) => void
  label: string
}

type Markers = ReadonlyMap<string, L.CircleMarker>

/**
 * The unlabelled map of Groot Blaasveld with a dot for every place. Tapping a dot picks the place.
 */
export function PlaceCanvas({ streetMap, places, focusedId, hoveredId, view, onPick, label }: PlaceCanvasProps) {
  const { quizMap, containerRef } = useQuizMap(streetMap)
  const [markers, setMarkers] = useState<Markers>()
  const pick = useEffectEvent((placeId: string) => onPick(placeId))

  useEffect(() => {
    if (!quizMap) return
    const created = new Map(places.map(place => [place.id, createMarker(place, () => pick(place.id)).addTo(quizMap.map)]))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the markers only exist once Leaflet has drawn the map
    setMarkers(created)
    return () => {
      for (const marker of created.values()) marker.remove()
    }
  }, [quizMap, places])

  useEffect(() => {
    if (!markers) return
    for (const place of places) {
      const marker = markers.get(place.id)
      marker?.setStyle(placeStyle(highlightOf(place.id, focusedId, hoveredId), place.approximatePosition))
    }
    // The picked place ends up on top of the others, the hovered one just below it.
    if (hoveredId) markers.get(hoveredId)?.bringToFront()
    if (focusedId) markers.get(focusedId)?.bringToFront()
  }, [markers, places, focusedId, hoveredId])

  useEffect(() => {
    if (!quizMap) return
    const { map } = quizMap
    // The map grows and shrinks with the layout.
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [quizMap])

  useEffect(() => {
    if (!quizMap || !view) return
    const { map, bounds } = quizMap
    const animate = !prefersReducedMotion()
    map.invalidateSize()
    const place = places.find(candidate => candidate.id === view.placeId)
    if (!place) {
      map.flyToBounds(bounds, { padding: [8, 8], animate, duration: 0.8 })
      return
    }
    map.flyTo([place.position.lat, place.position.lng], Math.max(map.getZoom(), FOCUS_ZOOM), { animate, duration: 0.8 })
  }, [quizMap, places, view])

  return (
    <div
      ref={containerRef}
      className="size-full"
      style={{ background: OUTSIDE_COLOUR }}
      role="application"
      aria-label={label}
    />
  )
}

function createMarker(place: NamedPlace, onClick: () => void) {
  return L.circleMarker([place.position.lat, place.position.lng], placeStyle('plain', place.approximatePosition))
    .bindTooltip(place.name, { direction: 'top', offset: [0, -10] })
    .on('click', onClick)
}

function highlightOf(placeId: string, focusedId?: string, hoveredId?: string): PlaceHighlight {
  if (placeId === focusedId) return 'focused'
  if (placeId === hoveredId) return 'hovered'
  return 'plain'
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
