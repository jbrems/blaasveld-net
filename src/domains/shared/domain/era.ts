import { circaYear, yearOf } from './year'
import { rangeContains, type YearRange } from './year-range'

export const ERA_IDS = ['origins', 'lordship', 'barony', 'village-life', 'world-wars', 'modern'] as const

export type EraId = typeof ERA_IDS[number]

/**
 * A chapter in the history of Blaasveld. Eras are shared by every bounded context.
 * Their names are presentation concerns and live in the dictionaries.
 */
export interface Era {
  readonly id: EraId
  readonly period: YearRange
}

export const ERAS: readonly Era[] = [
  {
    id: 'origins',
    period: { from: circaYear(-5500), until: yearOf(1124) },
  },
  {
    id: 'lordship',
    period: { from: yearOf(1125), until: yearOf(1565) },
  },
  {
    id: 'barony',
    period: { from: yearOf(1566), until: yearOf(1794) },
  },
  {
    id: 'village-life',
    period: { from: yearOf(1795), until: yearOf(1913) },
  },
  {
    id: 'world-wars',
    period: { from: yearOf(1914), until: yearOf(1945) },
  },
  {
    id: 'modern',
    period: { from: yearOf(1946) },
  },
]

/**
 * Type guard for era identifiers coming from URLs.
 * @param value - The raw value.
 */
export const isEraId = (value: string): value is EraId => (ERA_IDS as readonly string[]).includes(value)

/**
 * Finds an era by its identifier.
 * @param id - The era identifier.
 */
export const eraById = (id: EraId): Era => {
  const era = ERAS.find(candidate => candidate.id === id)
  if (!era) {
    throw new Error(`Unknown era: ${id}`)
  }
  return era
}

/**
 * Determines the era a calendar year belongs to.
 * @param value - The calendar year.
 */
export const eraOfYear = (value: number): Era =>
  ERAS.find(era => rangeContains(era.period, value)) ?? ERAS[0]!
