import type { Slug } from '@/domains/shared/domain'

/**
 * A birth or a death: the year, and where known the full date and the place.
 */
export interface LifeEvent {
  readonly year: number
  /** The year is an estimate, e.g. worked out from an age. */
  readonly approximate?: boolean
  readonly date?: string
  readonly place?: string
}

/**
 * Where a fact about a person comes from.
 */
export interface Source {
  readonly label: string
  readonly url?: string
}

/**
 * Someone who mattered to Blaasveld, often with a street named after them.
 */
export interface Person {
  readonly id: string
  readonly slug: Slug
  readonly name: string
  /** What the person is known for, in a few words, e.g. "Verzetsstrijder". */
  readonly role: string
  readonly born?: LifeEvent
  readonly died?: LifeEvent
  /** Roughly when the person lived, for people whose birth and death are unknown. */
  readonly activeAround?: number
  /** One sentence, for the overview. */
  readonly summary: string
  readonly paragraphs: readonly string[]
  /**
   * The ways the person is written in the texts of the site, most specific first.
   * Only names that cannot point to anyone else: "Lefebvre" alone could be any of three mayors.
   */
  readonly aliases: readonly string[]
  readonly sources: readonly Source[]
}

/**
 * The sort key of a person: the year of birth, else the year of death, else when they were known to live.
 * @param person - The person.
 */
const lifeYear = (person: Person) => person.born?.year ?? person.died?.year ?? person.activeAround ?? Number.POSITIVE_INFINITY

/**
 * Orders people from the earliest born to the latest.
 * @param people - The people to order.
 */
export const orderPeople = (people: readonly Person[]) => [...people].sort((a, b) => lifeYear(a) - lifeYear(b))
