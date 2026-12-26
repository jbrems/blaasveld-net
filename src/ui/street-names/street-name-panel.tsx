import type { MentionTarget } from '@/domains/people/domain'
import type { StreetName } from '@/domains/street-names/domain'
import { ArrowButton } from '@/ui/common/arrow-button'
import { ArrowLink } from '@/ui/common/arrow-link'
import { SourceLinks } from '@/ui/common/source-links'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { MentionText } from '@/ui/people/mention-text'
import type { PersonLink, PlaceLink } from './street-names.types'

interface StreetNamePanelProps {
  streetName: StreetName
  people: readonly PersonLink[]
  places: readonly PlaceLink[]
  targets: readonly MentionTarget[]
  onBack: () => void
  /** Shows a place the street is named after on the same map. */
  onSelectPlace: (placeId: string) => void
}

/**
 * The story behind one street name, with links to the people it is named after.
 */
export function StreetNamePanel({ streetName, people, places, targets, onBack, onSelectPlace }: StreetNamePanelProps) {
  const namesakes = people.filter(person => streetName.personIds.includes(person.id))
  const namesakePlaces = places.filter(place => place.streetIds.includes(streetName.streetId))
  return (
    <article key={streetName.streetId} className="animate-quiz-enter">
      <button type="button" onClick={onBack} className="text-sm font-semibold text-brick hover:underline">
        ← {COPY.streetNames.back}
      </button>
      <p className="mt-4 text-xs font-semibold tracking-wider text-moss uppercase">{COPY.streetNames.origins[streetName.origin]}</p>
      <h2 className="mt-1 text-3xl font-semibold">{streetName.name}</h2>
      {streetName.formerName && (
        <p className="mt-1 text-sm text-ink-soft italic">{fill(COPY.streetNames.formerName, { name: streetName.formerName })}</p>
      )}
      <div className="mt-4 space-y-3 font-serif text-lg leading-relaxed">
        {streetName.explanation.map(paragraph => (
          // The namesakes get their own link below, so only other people are linked in the text.
          <p key={paragraph.slice(0, 32)}><MentionText text={paragraph} targets={targets.filter(target => !namesakes.some(person => person.slug === target.slug))} /></p>
        ))}
      </div>
      <SourceLinks sources={streetName.sources} className="mt-3" />
      {namesakePlaces.length > 0 && (
        <ul className="mt-5 space-y-1">
          {namesakePlaces.map(place => (
            <li key={place.id}>
              <ArrowButton onClick={() => onSelectPlace(place.id)}>{fill(COPY.streetNames.aboutPlace, { name: place.name })}</ArrowButton>
            </li>
          ))}
        </ul>
      )}
      {namesakes.length > 0 && (
        <ul className="mt-5 space-y-1">
          {namesakes.map(person => (
            <li key={person.id}>
              <ArrowLink href={`/wie-is-wie/${person.slug}`}>{fill(COPY.streetNames.aboutPerson, { name: person.name })}</ArrowLink>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
