'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useEffectEvent, useState } from 'react'
import type { NamedPlace } from '@/domains/places/domain'
import type { Street, StreetMap } from '@/domains/quiz/domain'
import { createPlacePin, highlightPlacePin, type PlaceHighlight } from '@/ui/places/place-pin'
import { findNearestStreet } from '@/ui/quiz/street-quiz/hit-test'
import { OUTSIDE_COLOUR, streetStyle, type StreetHighlight } from '@/ui/quiz/street-quiz/map-style'
import { useQuizMap } from '@/ui/quiz/street-quiz/use-quiz-map'
import type { NameSelection } from './name-selection'

/** Close enough to see the street or place, far enough to see where it lies in the village. */
const STREET_ZOOM = 15.25
const PLACE_ZOOM = 15.5
/** How far a tap may land from a street, in pixels. Fingers need more room than a mouse. */
const TOUCH_TOLERANCE = 28
const MOUSE_TOLERANCE = 14
/** Taps this soon after the map moved are ignored, so the end of a pan or pinch never selects a street. */
const SETTLE_MS = 350

/**
 * A request to show part of the map. A new object moves the map again, even for the same name.
 */
export interface NameViewRequest {
  /** The street or place to zoom in on; none means all of Groot Blaasveld. */
  readonly target?: NameSelection
}

interface NameCanvasProps {
  streetMap: StreetMap
  /** The streets with an explained name: drawn in gold, and the only ones a tap can pick. */
  streetIds: ReadonlySet<string>
  places: readonly NamedPlace[]
  focused?: NameSelection
  hovered?: NameSelection
  view?: NameViewRequest
  onPick: (selection: NameSelection) => void
  label: string
}

type Markers = ReadonlyMap<string, L.Marker>

const tolerance = () => window.matchMedia('(pointer: coarse)').matches ? TOUCH_TOLERANCE : MOUSE_TOLERANCE

/** Only a real mouse hovers: on touch screens a tap would leave a street stuck in the hover colour. */
const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const idOf = (selection: NameSelection | undefined, kind: NameSelection['kind']) =>
  selection?.kind === kind ? selection.id : undefined

/**
 * The unlabelled map of Groot Blaasveld with the explained streets in gold and a pin for every place.
 * Tapping a gold street or a pin picks it.
 */
export function NameCanvas({ streetMap, streetIds, places, focused, hovered, view, onPick, label }: NameCanvasProps) {
  const { quizMap, containerRef } = useQuizMap(streetMap)
  const [markers, setMarkers] = useState<Markers>()
  /** The street or pin under the mouse on the map itself. */
  const [pointed, setPointed] = useState<NameSelection>()
  const point = useEffectEvent((next: NameSelection | undefined) =>
    setPointed(previous => previous?.kind === next?.kind && previous?.id === next?.id ? previous : next))
  const pick = useEffectEvent((selection: NameSelection) => onPick(selection))
  const streetAt = useEffectEvent((map: L.Map, at: L.Point, within: number) => {
    const streets = streetMap.streets.filter(street => streetIds.has(street.id))
    const street: Street | undefined = findNearestStreet(map, streets, at, within)
    return street?.id
  })

  useEffect(() => {
    if (!quizMap) return
    const created = new Map(places.map(place => [place.id, createMarker(place, {
      onClick: () => pick({ kind: 'place', id: place.id }),
      onHover: hovering => point(hovering ? { kind: 'place', id: place.id } : undefined),
    }).addTo(quizMap.map)]))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the markers only exist once Leaflet has drawn the map
    setMarkers(created)
    return () => {
      for (const marker of created.values()) marker.remove()
    }
  }, [quizMap, places])

  useEffect(() => {
    if (!quizMap) return
    const { map } = quizMap
    let moving = false
    let settledAt = 0
    const onMoveStart = () => {
      moving = true
    }
    const onMoveEnd = () => {
      moving = false
      settledAt = performance.now()
    }
    // A tap on a pin never reaches the map, so this only picks streets.
    const onClick = (event: L.LeafletMouseEvent) => {
      if (moving || performance.now() - settledAt <= SETTLE_MS) return
      const id = streetAt(map, event.containerPoint, tolerance())
      if (id) pick({ kind: 'street', id })
    }
    // Like the pins, a gold street under the mouse lights up and gets a pointer.
    const container = map.getContainer()
    const onMouseMove = (event: L.LeafletMouseEvent) => {
      if (moving || !canHover() || isOverPin(event)) return
      const id = streetAt(map, event.containerPoint, MOUSE_TOLERANCE)
      container.style.cursor = id ? 'pointer' : ''
      point(id ? { kind: 'street', id } : undefined)
    }
    const onMouseOut = () => {
      container.style.cursor = ''
      point(undefined)
    }
    map.on('movestart zoomstart', onMoveStart)
    map.on('moveend zoomend', onMoveEnd)
    map.on('click', onClick)
    map.on('mousemove', onMouseMove)
    map.on('mouseout', onMouseOut)
    return () => {
      map.off('movestart zoomstart', onMoveStart)
      map.off('moveend zoomend', onMoveEnd)
      map.off('click', onClick)
      map.off('mousemove', onMouseMove)
      map.off('mouseout', onMouseOut)
    }
  }, [quizMap])

  useEffect(() => {
    if (!quizMap) return
    const { map } = quizMap
    // The map grows and shrinks with the layout.
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [quizMap])

  const focusedStreet = idOf(focused, 'street') ?? idOf(hovered, 'street')
  const pointedStreet = idOf(pointed, 'street')
  useEffect(() => {
    if (!quizMap) return
    for (const street of streetMap.streets) {
      const layer = quizMap.streets.get(street.id)
      if (!layer) continue
      const highlight: StreetHighlight | undefined = street.id === focusedStreet ? 'focused'
        : street.id === pointedStreet ? 'hovered'
          : streetIds.has(street.id) ? 'named' : undefined
      // The focused street is shown whole, also where it runs on beyond the boundary.
      const whole = highlight === 'focused' && street.outline
      layer.setLatLngs((whole ? street.outline : street.lines) as unknown as L.LatLngExpression[][])
      layer.setStyle(streetStyle(highlight))
      if (highlight) layer.bringToFront()
    }
    if (pointedStreet) quizMap.streets.get(pointedStreet)?.bringToFront()
    if (focusedStreet) quizMap.streets.get(focusedStreet)?.bringToFront()
  }, [quizMap, streetMap, streetIds, focusedStreet, pointedStreet])

  const focusedPlace = idOf(focused, 'place')
  const hoveredPlace = idOf(hovered, 'place') ?? idOf(pointed, 'place')
  useEffect(() => {
    if (!markers) return
    for (const place of places) {
      const pin = markers.get(place.id)
      if (pin) highlightPlacePin(pin, highlightOf(place.id, focusedPlace, hoveredPlace))
    }
  }, [markers, places, focusedPlace, hoveredPlace])

  useEffect(() => {
    if (!quizMap || !view) return
    const { map, bounds } = quizMap
    const animate = !prefersReducedMotion()
    map.invalidateSize()
    const { target } = view
    if (target?.kind === 'place') {
      const place = places.find(candidate => candidate.id === target.id)
      if (place) {
        map.flyTo([place.position.lat, place.position.lng], Math.max(map.getZoom(), PLACE_ZOOM), { animate, duration: 0.8 })
        return
      }
    }
    const layer = target?.kind === 'street' ? quizMap.streets.get(target.id) : undefined
    if (layer) {
      map.flyToBounds(layer.getBounds(), { padding: [60, 60], maxZoom: STREET_ZOOM, animate, duration: 0.8 })
      return
    }
    map.flyToBounds(bounds, { padding: [8, 8], animate, duration: 0.8 })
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

interface MarkerEvents {
  onClick: () => void
  onHover: (hovering: boolean) => void
}

function createMarker(place: NamedPlace, { onClick, onHover }: MarkerEvents) {
  return createPlacePin(place)
    .bindTooltip(place.name, { direction: 'top' })
    .on('click', onClick)
    .on('mouseover', () => {
      if (canHover()) onHover(true)
    })
    .on('mouseout', () => onHover(false))
}

/** Leaflet also reports mouse moves over a pin to the map, where they would light up the street behind it. */
function isOverPin(event: L.LeafletMouseEvent) {
  const { target } = event.originalEvent
  return target instanceof Element && target.closest('.leaflet-marker-icon') !== null
}

function highlightOf(placeId: string, focusedId?: string, hoveredId?: string): PlaceHighlight {
  if (placeId === focusedId) return 'focused'
  if (placeId === hoveredId) return 'hovered'
  return 'plain'
}
