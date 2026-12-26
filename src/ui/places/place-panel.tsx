import type { MentionTarget } from '@/domains/people/domain'
import type { NameOrigin, NamedPlace } from '@/domains/places/domain'
import { ArrowButton } from '@/ui/common/arrow-button'
import { SourceLinks } from '@/ui/common/source-links'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { MentionText } from '@/ui/people/mention-text'
import type { StreetLink } from './places.types'

interface PlacePanelProps {
  place: NamedPlace
  streets: readonly StreetLink[]
  targets: readonly MentionTarget[]
  onBack: () => void
  /** Shows a street named after the place on the same map. */
  onSelectStreet: (streetId: string) => void
}

/**
 * The story of one place and where its name comes from.
 */
export function PlacePanel({ place, streets, targets, onBack, onSelectStreet }: PlacePanelProps) {
  const namesakeStreets = streets.filter(street => place.streetIds.includes(street.streetId))
  return (
    <article key={place.id} className="animate-quiz-enter">
      <button type="button" onClick={onBack} className="text-sm font-semibold text-brick hover:underline">
        ← {COPY.places.back}
      </button>
      <p className="mt-4 text-xs font-semibold tracking-wider text-moss uppercase">{COPY.places.kinds[place.kind]}</p>
      <h2 className="mt-1 text-3xl font-semibold">{place.name}</h2>
      {place.oldestTrace && (
        <p className="mt-1 text-sm text-ink-soft italic">{fill(COPY.places.oldestTrace, { trace: place.oldestTrace })}</p>
      )}
      <div className="mt-4 space-y-3 font-serif text-lg leading-relaxed">
        {place.story.map(paragraph => (
          <p key={paragraph.slice(0, 32)}><MentionText text={paragraph} targets={targets} /></p>
        ))}
      </div>
      {place.nameOrigin && <NameOriginNote origin={place.nameOrigin} />}
      {place.approximatePosition && <p className="mt-3 text-xs text-ink-soft">{COPY.places.approximate}</p>}
      <SourceLinks sources={place.sources} className="mt-3" />
      {namesakeStreets.length > 0 && (
        <ul className="mt-5 space-y-1">
          {namesakeStreets.map(street => (
            <li key={street.streetId}>
              <ArrowButton onClick={() => onSelectStreet(street.streetId)}>{fill(COPY.places.aboutStreet, { name: street.name })}</ArrowButton>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function NameOriginNote({ origin }: { origin: NameOrigin }) {
  return (
    <section className="mt-6 rounded-sm border-l-4 border-gold bg-ink/5 px-4 py-3">
      <h3 className="flex items-baseline justify-between gap-3 text-sm font-semibold">
        {COPY.places.nameTitle}
        <span className={`text-xs font-normal ${origin.certainty === 'uncertain' ? 'text-brick' : 'text-moss'}`}>
          {COPY.places.certainty[origin.certainty]}
        </span>
      </h3>
      <p className="mt-1 text-sm leading-relaxed">{origin.text}</p>
    </section>
  )
}
