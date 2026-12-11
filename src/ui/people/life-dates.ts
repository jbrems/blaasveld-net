import type { LifeEvent, Person } from '@/domains/people/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

const year = (event: LifeEvent) => `${event.approximate ? 'ca. ' : ''}${event.year}`

/**
 * A person's years, e.g. "1907–1943", "† ca. 316" or "rond 1650".
 * @param person - The person.
 */
export const lifeSpan = (person: Person) => {
  if (person.born && person.died) {
    return `${year(person.born)}–${year(person.died)}`
  }
  if (person.born) {
    return `° ${year(person.born)}`
  }
  if (person.died) {
    return `† ${year(person.died)}`
  }
  if (person.activeAround) {
    return fill(COPY.people.around, { year: person.activeAround })
  }
  return ''
}

/**
 * A birth or death in full, e.g. "15 augustus 1907, Blaasveld".
 * @param event - The birth or death.
 */
export const describeLifeEvent = (event: LifeEvent) => [event.date ?? year(event), event.place].filter(Boolean).join(', ')
