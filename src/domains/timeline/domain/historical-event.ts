import { eraOfYear, type EraId, type Place, type Year } from '@/domains/shared/domain'

export type EventTheme = 'nobility' | 'faith' | 'war' | 'nature' | 'society' | 'economy' | 'archaeology'

/**
 * Something that happened in Blaasveld, anchored in a year and, where known, a place.
 */
export interface HistoricalEvent {
  readonly id: string
  readonly year: Year
  readonly title: string
  readonly summary: string
  readonly themes: readonly EventTheme[]
  readonly storyId?: string
  readonly place?: Place
}

/**
 * Returns the era an event belongs to.
 * @param event - The historical event.
 */
export const eraOfEvent = (event: HistoricalEvent): EraId => eraOfYear(event.year.value).id
