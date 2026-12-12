'use client'

import { useEffect, useState } from 'react'
import type { MentionTarget } from '@/domains/people/domain'
import type { NamedPlace } from '@/domains/places/domain'
import type { StreetMap } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import type { PlaceViewRequest } from './place-canvas'
import { PlaceIndex } from './place-index'
import { PlaceMap } from './place-map'
import { PlacePanel } from './place-panel'
import { readSelectedPlace, writeSelectedPlace } from './place-url'
import type { StreetLink } from './places.types'

interface PlaceExplorerProps {
  streetMap: StreetMap
  places: readonly NamedPlace[]
  streets: readonly StreetLink[]
  targets: readonly MentionTarget[]
}

/**
 * The map of the notable places, and the story of the place that is picked.
 */
export function PlaceExplorer({ streetMap, places, streets, targets }: PlaceExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>()
  // The place under the mouse in the index, lit up on the map so it is easy to find.
  const [hoveredId, setHoveredId] = useState<string>()
  const [view, setView] = useState<PlaceViewRequest>()
  const selected = places.find(place => place.id === selectedId)

  function select(placeId: string | undefined) {
    setSelectedId(placeId)
    // The index is replaced by the place's story, so the mouse never leaves the hovered button.
    setHoveredId(undefined)
    setView({ placeId })
    writeSelectedPlace(placeId)
  }

  useEffect(() => {
    // A link such as /plaatsnamen?plek=hazewinkel opens on that place.
    const initial = readSelectedPlace()
    if (!initial || !places.some(place => place.id === initial)) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar only exists in the browser
    setSelectedId(initial)
    setView({ placeId: initial })
  }, [places])

  return (
    <div className="container-page grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="relative h-[60vh] min-h-80 overflow-hidden rounded-sm ring-1 ring-gold/30 lg:h-[75vh]">
        <PlaceMap
          streetMap={streetMap}
          places={places}
          focusedId={selectedId}
          hoveredId={hoveredId}
          view={view}
          onPick={select}
          label={COPY.places.mapLabel}
        />
        <button
          type="button"
          onClick={() => select(undefined)}
          className="absolute right-3 bottom-8 z-[500] rounded-full bg-parchment/90 px-4 py-2 text-sm font-semibold text-ink shadow hover:bg-ink hover:text-parchment"
        >
          {COPY.places.showAll}
        </button>
      </div>
      <aside aria-live="polite" className="parchment-sheet rounded-sm p-6 lg:max-h-[75vh] lg:overflow-y-auto">
        {selected
          ? <PlacePanel place={selected} streets={streets} targets={targets} onBack={() => select(undefined)} />
          : <PlaceIndex places={places} onSelect={select} onHover={setHoveredId} />}
      </aside>
    </div>
  )
}
