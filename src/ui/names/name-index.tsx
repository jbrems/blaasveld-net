import type { NamedPlace } from '@/domains/places/domain'
import type { StreetName } from '@/domains/street-names/domain'
import { COPY } from '@/ui/copy'
import { PlaceIndex } from '@/ui/places/place-index'
import { StreetNameIndex } from '@/ui/street-names/street-name-index'
import type { NameSelection } from './name-selection'

type NameKind = NameSelection['kind']

const KINDS: readonly NameKind[] = ['street', 'place']

interface NameIndexProps {
  kind: NameKind
  onKindChange: (kind: NameKind) => void
  streetNames: readonly StreetName[]
  places: readonly NamedPlace[]
  onSelect: (selection: NameSelection) => void
  /** Called with the name under the mouse, or without one when the mouse leaves it. */
  onHover: (selection: NameSelection | undefined) => void
}

/**
 * Every explained street and every place, one list at a time.
 */
export function NameIndex({ kind, onKindChange, streetNames, places, onSelect, onHover }: NameIndexProps) {
  const counts: Record<NameKind, number> = { street: streetNames.length, place: places.length }
  const pick = (picked: NameKind) => (id: string) => onSelect({ kind: picked, id })
  const hover = (hovered: NameKind) => (id: string | undefined) => onHover(id ? { kind: hovered, id } : undefined)
  return (
    <div>
      <h2 className="text-2xl font-semibold">{COPY.names.chooseTitle}</h2>
      <p className="mt-1 text-sm text-ink-soft">{COPY.names.chooseHint}</p>
      <div role="radiogroup" aria-label={COPY.names.tabsLabel} className="mt-4 mb-3 grid grid-cols-2 gap-1 rounded-full bg-ink/5 p-1">
        {KINDS.map(option => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={option === kind}
            onClick={() => onKindChange(option)}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${option === kind ? 'bg-ink text-parchment' : 'text-ink hover:text-brick'}`}
          >
            {COPY.names.tabs[option]} <span className="font-normal opacity-70">{counts[option]}</span>
          </button>
        ))}
      </div>
      {kind === 'street'
        ? <StreetNameIndex streetNames={streetNames} onSelect={pick('street')} onHover={hover('street')} />
        : <PlaceIndex places={places} onSelect={pick('place')} onHover={hover('place')} />}
    </div>
  )
}
