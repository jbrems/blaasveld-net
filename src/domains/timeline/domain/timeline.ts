import { compareYears, ERAS, type Era, type EraId } from '@/domains/shared/domain'
import { eraOfEvent, type HistoricalEvent } from './historical-event'

/**
 * A chapter of the timeline: an era and the events that happened in it.
 */
export interface TimelineChapter {
  readonly era: Era
  readonly events: readonly HistoricalEvent[]
}

/**
 * Sorts events chronologically without mutating the input.
 * @param events - The events to sort.
 */
export const sortChronologically = (events: readonly HistoricalEvent[]) =>
  [...events].sort((a, b) => compareYears(a.year, b.year))

const eventsInEra = (events: readonly HistoricalEvent[], eraId: EraId) =>
  events.filter(event => eraOfEvent(event) === eraId)

/**
 * Groups events into chapters, one per era, in chronological order.
 * @param events - All known events.
 */
export const buildTimeline = (events: readonly HistoricalEvent[]): TimelineChapter[] => {
  const sorted = sortChronologically(events)
  return ERAS.map(era => ({ era, events: eventsInEra(sorted, era.id) }))
}
