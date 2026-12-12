import { STREET_NAME_ORIGINS, type StreetName, type StreetNameOrigin } from '@/domains/street-names/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

interface StreetNameIndexProps {
  streetNames: readonly StreetName[]
  onSelect: (streetId: string) => void
  /** Called with the street under the mouse, or without one when the mouse leaves it. */
  onHover: (streetId: string | undefined) => void
}

/**
 * Every explained street, grouped by what its name refers to.
 */
export function StreetNameIndex({ streetNames, onSelect, onHover }: StreetNameIndexProps) {
  return (
    <div>
      <h2 className="text-2xl font-semibold">{COPY.streetNames.chooseTitle}</h2>
      <p className="mt-1 text-sm text-ink-soft">{COPY.streetNames.chooseHint}</p>
      <p className="mt-1 text-xs text-ink-soft">{fill(COPY.streetNames.count, { count: streetNames.length })}</p>
      {STREET_NAME_ORIGINS.map(origin => (
        <OriginGroup key={origin} origin={origin} streetNames={streetNames.filter(name => name.origin === origin)} onSelect={onSelect} onHover={onHover} />
      ))}
    </div>
  )
}

function OriginGroup({ origin, streetNames, onSelect, onHover }: StreetNameIndexProps & { origin: StreetNameOrigin }) {
  if (streetNames.length === 0) {
    return null
  }
  return (
    <section className="mt-5">
      <h3 className="text-xs font-semibold tracking-wider text-moss uppercase">{COPY.streetNames.origins[origin]}</h3>
      <ul className="mt-1">
        {streetNames.map(name => (
          <li key={name.streetId}>
            <button
              type="button"
              onClick={() => onSelect(name.streetId)}
              // Only a real mouse hovers: on a touch screen a tap selects the street straight away.
              onPointerEnter={event => event.pointerType === 'mouse' && onHover(name.streetId)}
              onPointerLeave={event => event.pointerType === 'mouse' && onHover(undefined)}
              className="w-full rounded-md px-2 py-1 text-left hover:bg-ink/5 hover:text-brick"
            >
              {name.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
