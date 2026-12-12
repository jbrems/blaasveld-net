'use client'

import { useEffect, useMemo, useState } from 'react'
import type { MentionTarget } from '@/domains/people/domain'
import type { Street, StreetMap } from '@/domains/quiz/domain'
import type { StreetName } from '@/domains/street-names/domain'
import { COPY } from '@/ui/copy'
import type { StreetHighlight } from '@/ui/quiz/street-quiz/map-style'
import type { ViewRequest } from '@/ui/quiz/street-quiz/quiz-canvas'
import { QuizMap } from '@/ui/quiz/street-quiz/quiz-map'
import { StreetNameIndex } from './street-name-index'
import { StreetNamePanel } from './street-name-panel'
import type { PersonLink } from './street-names.types'
import { readSelectedStreet, writeSelectedStreet } from './street-name-url'

interface StreetNameExplorerProps {
  streetMap: StreetMap
  streetNames: readonly StreetName[]
  people: readonly PersonLink[]
  targets: readonly MentionTarget[]
}

/** Close enough to see the street, far enough to see where it lies in the village. */
const FOCUS_ZOOM = 15.25

const highlightsFor = (streetNames: readonly StreetName[], selectedId?: string) => {
  const highlights = new Map<string, StreetHighlight>(streetNames.map(name => [name.streetId, 'named']))
  if (selectedId) {
    highlights.set(selectedId, 'focused')
  }
  return highlights
}

/**
 * The map of the streets with an explained name, and the story of the street that is picked.
 */
export function StreetNameExplorer({ streetMap, streetNames, people, targets }: StreetNameExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>()
  // The street under the mouse in the index, lit up on the map so it is easy to find.
  const [hoveredId, setHoveredId] = useState<string>()
  const [view, setView] = useState<ViewRequest>()
  const pickableIds = useMemo(() => new Set(streetNames.map(name => name.streetId)), [streetNames])
  const highlights = useMemo(() => highlightsFor(streetNames, selectedId ?? hoveredId), [streetNames, selectedId, hoveredId])
  const selected = streetNames.find(name => name.streetId === selectedId)

  const select = (streetId: string | undefined) => {
    setSelectedId(streetId)
    // The index is replaced by the street's story, so the mouse never leaves the hovered button.
    setHoveredId(undefined)
    setView({ streetIds: streetId ? [streetId] : [], maxZoom: FOCUS_ZOOM })
    writeSelectedStreet(streetId)
  }

  useEffect(() => {
    // A link such as /straatnamen?straat=jan-neutjensstraat opens on that street.
    const initial = readSelectedStreet()
    if (initial && pickableIds.has(initial)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar only exists in the browser
      setSelectedId(initial)
      setView({ streetIds: [initial], maxZoom: FOCUS_ZOOM })
    }
  }, [pickableIds])

  const pick = (street: Street | undefined) => {
    if (street) {
      select(street.id)
    }
  }

  return (
    <div className="container-page grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="relative h-[60vh] min-h-80 overflow-hidden rounded-sm ring-1 ring-gold/30 lg:h-[75vh]">
        <QuizMap
          streetMap={streetMap}
          highlights={highlights}
          view={view}
          pickableIds={pickableIds}
          onPick={pick}
          label={COPY.streetNames.mapLabel}
        />
        <button
          type="button"
          onClick={() => select(undefined)}
          className="absolute right-3 bottom-8 z-[500] rounded-full bg-parchment/90 px-4 py-2 text-sm font-semibold text-ink shadow hover:bg-ink hover:text-parchment"
        >
          {COPY.streetNames.showAll}
        </button>
      </div>
      <aside aria-live="polite" className="parchment-sheet rounded-sm p-6 lg:max-h-[75vh] lg:overflow-y-auto">
        {selected
          ? <StreetNamePanel streetName={selected} people={people} targets={targets} onBack={() => select(undefined)} />
          : <StreetNameIndex streetNames={streetNames} onSelect={select} onHover={setHoveredId} />}
      </aside>
    </div>
  )
}
