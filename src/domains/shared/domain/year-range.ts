import type { Year } from './year'

/**
 * A closed period between two years. An absent end means "until today".
 */
export interface YearRange {
  readonly from: Year
  readonly until?: Year
}

/**
 * Checks whether a calendar year falls inside a range.
 * @param range - The range to test.
 * @param value - The calendar year.
 */
export const rangeContains = (range: YearRange, value: number) =>
  value >= range.from.value && (range.until === undefined || value <= range.until.value)

