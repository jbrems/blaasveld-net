'use client'

import L from 'leaflet'
import { useCallback, useState } from 'react'
import type { Polyline, StreetMap } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import {
  BOUNDARY_FILL,
  EDGE_MASK,
  MASK,
  OFFICIAL_BOUNDARY_STYLE,
  SURROUNDING_FILL,
  SURROUNDING_ROAD_STYLE,
  PATH_STYLE,
  RAILWAY_STYLE,
  streetStyle,
  WATER_STYLE,
  WATERWAY_STYLE,
} from './map-style'

const MAX_ZOOM = 18
const WORLD: Polyline = [[-89, -179], [-89, 179], [89, 179], [89, -179]]

export type StreetLayers = ReadonlyMap<string, L.Polyline>

const line = (polyline: Polyline) => polyline as unknown as L.LatLngExpression[]

const lines = (polylines: readonly Polyline[]) => polylines as unknown as L.LatLngExpression[][]

/** Draws the map around Blaasveld, to be dimmed by the mask. Blaasveld itself is painted over it. */
const drawSurroundings = (map: L.Map, renderer: L.Renderer, { surroundings }: StreetMap) => {
  L.polygon(line(surroundings.extent), { ...SURROUNDING_FILL, renderer, interactive: false }).addTo(map)
  L.polygon(lines(surroundings.water), { ...WATER_STYLE, renderer, interactive: false }).addTo(map)
  L.polyline(lines(surroundings.waterways), { ...WATERWAY_STYLE, renderer, interactive: false }).addTo(map)
  L.polyline(lines(surroundings.roads), { ...SURROUNDING_ROAD_STYLE, renderer, interactive: false }).addTo(map)
  L.polyline(lines(surroundings.railways), { ...RAILWAY_STYLE, renderer, interactive: false }).addTo(map)
}

/** Draws everything but the streets, back to front. The mask dims whatever lies outside the boundary. */
const drawBackground = (map: L.Map, renderer: L.Renderer, streetMap: StreetMap) => {
  const boundary = line(streetMap.boundary)
  drawSurroundings(map, renderer, streetMap)
  L.polygon(boundary, { ...BOUNDARY_FILL, renderer, interactive: false }).addTo(map)
  L.polygon(lines(streetMap.water), { ...WATER_STYLE, renderer, interactive: false }).addTo(map)
  L.polyline(lines(streetMap.waterways), { ...WATERWAY_STYLE, renderer, interactive: false }).addTo(map)
  L.polyline(lines(streetMap.paths), { ...PATH_STYLE, renderer, interactive: false }).addTo(map)
  L.polyline(lines(streetMap.railways), { ...RAILWAY_STYLE, renderer, interactive: false }).addTo(map)
  L.polygon([line(WORLD), boundary], { ...MASK, renderer, interactive: false }).addTo(map)
  L.polygon([line(WORLD), line(streetMap.surroundings.extent)], { ...EDGE_MASK, renderer, interactive: false }).addTo(map)
  if (streetMap.officialBoundary) {
    L.polyline(line(streetMap.officialBoundary), { ...OFFICIAL_BOUNDARY_STYLE, renderer, interactive: false }).addTo(map)
  }
}

const drawStreets = (map: L.Map, renderer: L.Renderer, streetMap: StreetMap): StreetLayers =>
  new Map(streetMap.streets.map(street => [
    street.id,
    L.polyline(lines(street.lines), { ...streetStyle(), renderer, interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(map),
  ]))

const createMap = (node: HTMLElement, streetMap: StreetMap) => {
  const bounds = L.latLngBounds(line(streetMap.boundary))
  const map = L.map(node, {
    maxZoom: MAX_ZOOM,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 120,
    maxBounds: L.latLngBounds(line(streetMap.surroundings.extent)),
    maxBoundsViscosity: 1,
    attributionControl: false,
  })
  L.control.attribution({ prefix: false }).addAttribution(COPY.quiz.streets.attribution).addTo(map)
  map.fitBounds(bounds, { padding: [8, 8] })
  map.setMinZoom(map.getZoom() - 0.5)
  const renderer = L.canvas({ padding: 0.5 })
  drawBackground(map, renderer, streetMap)
  const streets = drawStreets(map, renderer, streetMap)
  if (streetMap.officialBoundary) addBoundaryLegend(map)
  return { map, streets, bounds }
}

/**
 * Creates the unlabelled quiz map on the element the returned ref is attached to.
 * @param streetMap - What to draw.
 */
export const useQuizMap = (streetMap: StreetMap) => {
  const [quizMap, setQuizMap] = useState<ReturnType<typeof createMap>>()
  const containerRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) {
      return
    }
    const instance = createMap(node, streetMap)
    setQuizMap(instance)
    return () => {
      instance.map.remove()
      setQuizMap(undefined)
    }
  }, [streetMap])
  return { quizMap, containerRef }
}

/** Explains the line of the official boundary, in the one corner that every page leaves free. */
function addBoundaryLegend(map: L.Map) {
  const legend = new L.Control({ position: 'topright' })
  legend.onAdd = () => {
    // Taps pass through to the streets underneath; Leaflet makes controls catch them by default.
    const element = L.DomUtil.create('div', 'pointer-events-none! flex items-center gap-2 rounded-full bg-parchment/90 px-3 py-1 text-xs text-ink shadow')
    const swatch = L.DomUtil.create('span', 'w-5 border-t-2', element)
    swatch.style.borderColor = OFFICIAL_BOUNDARY_STYLE.color ?? ''
    element.append(COPY.quiz.streets.officialBoundary)
    return element
  }
  legend.addTo(map)
}
