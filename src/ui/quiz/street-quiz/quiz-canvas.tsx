'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useEffectEvent } from 'react'
import type { Street, StreetMap } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { findNearestStreet } from './hit-test'
import { OUTSIDE_COLOUR, streetStyle, type StreetHighlight } from './map-style'
import { useQuizMap } from './use-quiz-map'

/** How far a tap may land from a street, in pixels. Fingers need more room than a mouse. */
const TOUCH_TOLERANCE = 28
const MOUSE_TOLERANCE = 14
/** Taps this soon after the map moved are ignored, so the end of a pan or pinch never selects a street. */
const SETTLE_MS = 350

/**
 * A request to show part of the map. A new object moves the map again, even with the same streets.
 */
export interface ViewRequest {
  /** The streets to fit in view; none means all of Blaasveld. */
  readonly streetIds: readonly string[]
  /** How far the map may zoom in on the streets. */
  readonly maxZoom?: number
}

export interface QuizCanvasProps {
  streetMap: StreetMap
  highlights: ReadonlyMap<string, StreetHighlight>
  view?: ViewRequest
  /** The streets a tap can pick. All streets when left out. */
  pickableIds?: ReadonlySet<string>
  /** Called with the street nearest to a tap, or without one when the tap was far from every street. */
  onPick?: (street: Street | undefined) => void
  label?: string
}

const tolerance = () => window.matchMedia('(pointer: coarse)').matches ? TOUCH_TOLERANCE : MOUSE_TOLERANCE

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The unlabelled map of Blaasveld. A tap only picks a street: answering is always a separate step.
 */
export function QuizCanvas({ streetMap, highlights, view, pickableIds, onPick, label = COPY.quiz.streets.mapLabel }: QuizCanvasProps) {
  const { quizMap, containerRef } = useQuizMap(streetMap)

  const pick = useEffectEvent((point: L.Point) => {
    if (quizMap && onPick) {
      const streets = pickableIds ? streetMap.streets.filter(street => pickableIds.has(street.id)) : streetMap.streets
      onPick(findNearestStreet(quizMap.map, streets, point, tolerance()))
    }
  })

  useEffect(() => {
    if (!quizMap) {
      return
    }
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
    const onClick = (event: L.LeafletMouseEvent) => {
      if (!moving && performance.now() - settledAt > SETTLE_MS) {
        pick(event.containerPoint)
      }
    }
    map.on('movestart zoomstart', onMoveStart)
    map.on('moveend zoomend', onMoveEnd)
    map.on('click', onClick)
    return () => {
      map.off('movestart zoomstart', onMoveStart)
      map.off('moveend zoomend', onMoveEnd)
      map.off('click', onClick)
    }
  }, [quizMap])

  useEffect(() => {
    if (!quizMap) {
      return
    }
    const { map } = quizMap
    // The map grows and shrinks with the layout, e.g. when the game fills the screen on a phone.
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [quizMap])

  useEffect(() => {
    if (!quizMap) {
      return
    }
    for (const street of streetMap.streets) {
      const layer = quizMap.streets.get(street.id)
      const highlight = highlights.get(street.id)
      if (!layer) {
        continue
      }
      // A highlighted street is shown whole, also where it runs on beyond the boundary.
      const whole = highlight && highlight !== 'named' && street.outline
      layer.setLatLngs((whole ? street.outline : street.lines) as unknown as L.LatLngExpression[][])
      layer.setStyle(streetStyle(highlight))
      if (highlight) {
        layer.bringToFront()
      }
    }
    // Marked streets can be many: the selected or answered ones must still end up on top of them.
    for (const [id, highlight] of highlights) {
      if (highlight !== 'named') {
        quizMap.streets.get(id)?.bringToFront()
      }
    }
  }, [quizMap, streetMap, highlights])

  useEffect(() => {
    if (!quizMap || !view) {
      return
    }
    quizMap.map.invalidateSize()
    const layers = view.streetIds.map(id => quizMap.streets.get(id)).filter(layer => layer !== undefined)
    const target = layers.length > 0 ? L.featureGroup(layers).getBounds() : quizMap.bounds
    const padding: L.PointExpression = layers.length > 0 ? [60, 60] : [8, 8]
    quizMap.map.flyToBounds(target, { padding, maxZoom: view.maxZoom ?? 16.5, animate: !prefersReducedMotion(), duration: 0.8 })
  }, [quizMap, view])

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
