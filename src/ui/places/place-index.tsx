import { PLACE_KINDS, type NamedPlace, type PlaceKind } from '@/domains/places/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

interface PlaceIndexProps {
  places: readonly NamedPlace[]
  onSelect: (placeId: string) => void
  /** Called with the place under the mouse, or without one when the mouse leaves it. */
  onHover: (placeId: string | undefined) => void
}

/**
 * Every place, grouped by kind.
 */
export function PlaceIndex({ places, onSelect, onHover }: PlaceIndexProps) {
  return (
    <div>
      <h2 className="text-2xl font-semibold">{COPY.places.chooseTitle}</h2>
      <p className="mt-1 text-sm text-ink-soft">{COPY.places.chooseHint}</p>
      <p className="mt-1 text-xs text-ink-soft">{fill(COPY.places.count, { count: places.length })}</p>
      {PLACE_KINDS.map(kind => (
        <KindGroup key={kind} kind={kind} places={places.filter(place => place.kind === kind)} onSelect={onSelect} onHover={onHover} />
      ))}
    </div>
  )
}

function KindGroup({ kind, places, onSelect, onHover }: PlaceIndexProps & { kind: PlaceKind }) {
  if (places.length === 0) return null
  return (
    <section className="mt-5">
      <h3 className="text-xs font-semibold tracking-wider text-moss uppercase">{COPY.places.kinds[kind]}</h3>
      <ul className="mt-1">
        {places.map(place => (
          <li key={place.id}>
            <button
              type="button"
              onClick={() => onSelect(place.id)}
              // Only a real mouse hovers: on a touch screen a tap selects the place straight away.
              onPointerEnter={event => event.pointerType === 'mouse' && onHover(place.id)}
              onPointerLeave={event => event.pointerType === 'mouse' && onHover(undefined)}
              className="flex w-full items-baseline justify-between gap-3 rounded-md px-2 py-1 text-left hover:bg-ink/5 hover:text-brick"
            >
              {place.name}
              {place.nameOrigin.certainty === 'uncertain' && (
                <span className="shrink-0 text-xs text-ink-soft italic">{COPY.places.uncertainBadge}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
