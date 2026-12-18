import { compareYears } from '@/domains/shared/domain'
import type { HistoricalEvent } from './historical-event'

/**
 * Sorts events chronologically without mutating the input.
 * @param events - The events to sort.
 */
export const sortChronologically = (events: readonly HistoricalEvent[]) =>
  [...events].sort((a, b) => compareYears(a.year, b.year))
