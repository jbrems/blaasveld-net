'use client'

import { useEffect, useMemo, useState } from 'react'
import type { MentionTarget } from '@/domains/people/domain'
import type { NamedPlace } from '@/domains/places/domain'
import type { StreetMap } from '@/domains/quiz/domain'
import type { StreetName } from '@/domains/street-names/domain'
import { COPY } from '@/ui/copy'
import { PlacePanel } from '@/ui/places/place-panel'
import { StreetNamePanel } from '@/ui/street-names/street-name-panel'
import type { PersonLink } from '@/ui/street-names/street-names.types'
import type { NameViewRequest } from './name-canvas'
import { NameIndex } from './name-index'
import { NameMap } from './name-map'
import type { NameSelection } from './name-selection'
import { readSelectedName, writeSelectedName } from './name-url'

interface NameExplorerProps {
  streetMap: StreetMap
  streetNames: readonly StreetName[]
  places: readonly NamedPlace[]
  people: readonly PersonLink[]
  targets: readonly MentionTarget[]
}

/**
 * One map with the explained streets and the notable places, and the story of the street or place that is picked.
 */
export function NameExplorer({ streetMap, streetNames, places, people, targets }: NameExplorerProps) {
  const [selected, setSelected] = useState<NameSelection>()
  // The name under the mouse in the index, lit up on the map so it is easy to find.
  const [hovered, setHovered] = useState<NameSelection>()
  const [view, setView] = useState<NameViewRequest>()
  // The list shown when nothing is picked: the one of the last street or place that was.
  const [kind, setKind] = useState<NameSelection['kind']>('street')
  const streetIds = useMemo(() => new Set(streetNames.map(name => name.streetId)), [streetNames])
  const streets = useMemo(() => streetNames.map(({ streetId, name }) => ({ streetId, name })), [streetNames])

  const exists = (selection: NameSelection) =>
    selection.kind === 'street' ? streetIds.has(selection.id) : places.some(place => place.id === selection.id)

  const select = (selection: NameSelection | undefined) => {
    setSelected(selection)
    if (selection) setKind(selection.kind)
    // The index is replaced by the story, so the mouse never leaves the hovered button.
    setHovered(undefined)
    setView({ target: selection })
    writeSelectedName(selection)
  }

  useEffect(() => {
    // A link such as /kaart?straat=jan-neutjensstraat or /kaart?plek=hazewinkel opens on that street or place.
    const initial = readSelectedName()
    if (!initial || !exists(initial)) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar only exists in the browser
    setSelected(initial)
    setKind(initial.kind)
    setView({ target: initial })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the first address counts
  }, [])

  const streetName = selected?.kind === 'street' ? streetNames.find(name => name.streetId === selected.id) : undefined
  const place = selected?.kind === 'place' ? places.find(candidate => candidate.id === selected.id) : undefined

  return (
    <div className="container-page grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="relative h-[60vh] min-h-80 overflow-hidden rounded-sm ring-1 ring-gold/30 lg:h-[75vh]">
        <NameMap
          streetMap={streetMap}
          streetIds={streetIds}
          places={places}
          focused={selected}
          hovered={hovered}
          view={view}
          onPick={select}
          label={COPY.names.mapLabel}
        />
        <button
          type="button"
          onClick={() => select(undefined)}
          className="absolute right-3 bottom-8 z-[500] rounded-full bg-parchment/90 px-4 py-2 text-sm font-semibold text-ink shadow hover:bg-ink hover:text-parchment"
        >
          {COPY.names.showAll}
        </button>
      </div>
      <aside aria-live="polite" className="parchment-sheet rounded-sm p-6 lg:max-h-[75vh] lg:overflow-y-auto">
        {streetName && (
          <StreetNamePanel
            streetName={streetName}
            people={people}
            places={places}
            targets={targets}
            onBack={() => select(undefined)}
            onSelectPlace={id => select({ kind: 'place', id })}
          />
        )}
        {place && (
          <PlacePanel
            place={place}
            streets={streets}
            targets={targets}
            onBack={() => select(undefined)}
            onSelectStreet={id => select({ kind: 'street', id })}
          />
        )}
        {!streetName && !place && (
          <NameIndex
            kind={kind}
            onKindChange={setKind}
            streetNames={streetNames}
            places={places}
            onSelect={select}
            onHover={setHovered}
          />
        )}
      </aside>
    </div>
  )
}
