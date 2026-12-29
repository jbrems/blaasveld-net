'use client'

import L from 'leaflet'
import { useEffect } from 'react'
import type { NamedPlace } from '@/domains/places/domain'
import type { Place } from '@/domains/shared/domain'
import { COPY } from '@/ui/copy'
import { canHover, createPlacePin, highlightPlacePin, type PinnedPlace } from '@/ui/places/place-pin'

/** The name of the place with a link to its story, built as DOM nodes so no HTML is injected. */
const createPopup = (place: NamedPlace) => {
  const container = document.createElement('div')
  const name = document.createElement('strong')
  name.className = 'block font-serif text-base'
  name.textContent = place.name
  const link = document.createElement('a')
  link.className = 'mt-1 block text-sm underline'
  link.href = `/kaart?plek=${place.id}`
  link.textContent = COPY.maps.readMore
  container.append(name, link)
  return container
}

/** A pin that shows its name and grows under the mouse. */
const addPin = (group: L.LayerGroup, place: PinnedPlace) => {
  const pin = createPlacePin(place, true)
    .bindTooltip(place.name, { direction: 'top' })
    .on('mouseover', () => {
      if (canHover()) highlightPlacePin(pin, 'hovered')
    })
    .on('mouseout', () => highlightPlacePin(pin, 'plain'))
    .addTo(group)
  pin.getElement()?.setAttribute('aria-label', place.name)
  return pin
}

/**
 * Marks places with the same pins as on the map of street and place names.
 * @param map - The Leaflet map.
 * @param places - The places to mark.
 */
export const usePlacePins = (map: L.Map | undefined, places: readonly NamedPlace[]) => {
  useEffect(() => {
    if (!map) {
      return
    }
    const group = L.layerGroup().addTo(map)
    for (const place of places) {
      addPin(group, place).bindPopup(() => createPopup(place))
    }
    return () => {
      group.remove()
    }
  }, [map, places])
}

/**
 * Marks towns outside the village with a pin that only shows their name.
 * @param map - The Leaflet map.
 * @param towns - The towns to mark.
 */
export const useTownPins = (map: L.Map | undefined, towns: readonly Place[]) => {
  useEffect(() => {
    if (!map) {
      return
    }
    const group = L.layerGroup().addTo(map)
    for (const { id, name, position, approximate } of towns) {
      addPin(group, { id, name, kind: 'building', position, approximatePosition: approximate })
    }
    return () => {
      group.remove()
    }
  }, [map, towns])
}
