import type { Source } from '@/domains/shared/domain'

/**
 * What a street name refers to.
 */
export type StreetNameOrigin = 'person' | 'history' | 'landscape' | 'industry'

export const STREET_NAME_ORIGINS: readonly StreetNameOrigin[] = ['person', 'history', 'landscape', 'industry']

/**
 * Why a street is called what it is called.
 */
export interface StreetName {
  /** The id of the street on the street map. */
  readonly streetId: string
  readonly name: string
  readonly origin: StreetNameOrigin
  readonly explanation: readonly string[]
  /** The people the street is named after, by id. */
  readonly personIds: readonly string[]
  /** What the street was called before, if it was renamed. */
  readonly formerName?: string
  readonly sources: readonly Source[]
}

/**
 * Orders street names alphabetically, the way a street index does.
 * @param names - The street names.
 */
export const orderStreetNames = (names: readonly StreetName[]) => [...names].sort((a, b) => a.name.localeCompare(b.name, 'nl'))
