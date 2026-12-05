import type { Year, YearRange } from '@/domains/shared/domain'

const formatValue = (value: number) => value < 0 ? `${Math.abs(value)} v.Chr.` : `${value}`

/**
 * Formats a year for display, e.g. "ca. 800 v.Chr." or "1125".
 * @param year - The year to format.
 */
export const formatYear = (year: Year) => `${year.circa ? 'ca. ' : ''}${formatValue(year.value)}`

/**
 * Formats a bare calendar year, e.g. "800 v.Chr.".
 * @param value - The calendar year.
 */
export const formatYearValue = formatValue

/**
 * Formats a range for display, e.g. "1810 – heden".
 * @param range - The range to format.
 */
export const formatRange = (range: YearRange) =>
  `${formatYear(range.from)} – ${range.until ? formatYear(range.until) : 'heden'}`

/**
 * Fills the {placeholders} of a template.
 * @param template - Text with {named} placeholders.
 * @param values - The values to insert.
 */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => `${values[key] ?? match}`)
