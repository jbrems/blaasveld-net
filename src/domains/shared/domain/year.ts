/**
 * A point in time expressed as a calendar year.
 * Negative values are years before the common era.
 */
export interface Year {
  readonly value: number
  readonly circa: boolean
}

/**
 * Creates an exact year.
 * @param value - The calendar year, negative for BC.
 */
export const yearOf = (value: number): Year => ({ value, circa: false })

/**
 * Creates an approximate year.
 * @param value - The calendar year, negative for BC.
 */
export const circaYear = (value: number): Year => ({ value, circa: true })

/**
 * Orders two years chronologically.
 * @param a - First year.
 * @param b - Second year.
 */
export const compareYears = (a: Year, b: Year) => a.value - b.value
