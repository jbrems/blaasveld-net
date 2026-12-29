import { rangeContains, type Slug, type YearRange } from '@/domains/shared/domain'
import type { MapImagery } from './map-imagery'

export type MapKind = 'reconstruction' | 'survey' | 'present'

/**
 * A map of the village in a given period: a reconstruction, a historical survey or today's map.
 * The coverage is the stretch of history the map is the best picture of.
 */
export interface HistoricalMap {
  readonly id: string
  readonly slug: Slug
  readonly kind: MapKind
  readonly title: string
  readonly referenceYear: number
  readonly surveyed?: YearRange
  readonly coverage: YearRange
  readonly description: string
  readonly lookFor: readonly string[]
  readonly imagery: MapImagery
}

/**
 * A map that can be explored on its own page. The reconstructions of the time before the first surveyed
 * maps are not: they only illustrate the timeline.
 */
export interface ExplorableMap extends HistoricalMap {
  readonly kind: Exclude<MapKind, 'reconstruction'>
  readonly imagery: Exclude<MapImagery, { type: 'reconstruction' }>
}

/**
 * Tells whether a map can be explored on its own page.
 * @param map - The map.
 */
export const isExplorable = (map: HistoricalMap): map is ExplorableMap =>
  map.kind !== 'reconstruction' && map.imagery.type !== 'reconstruction'

/**
 * Tells whether a map shows the village as it is today.
 * @param map - The map.
 */
export const isPresentDay = (map: HistoricalMap) => map.kind === 'present'

/**
 * Finds the map that best shows the village in a given year.
 * @param maps - All maps.
 * @param year - The calendar year.
 */
export const mapCoveringYear = (maps: readonly HistoricalMap[], year: number) =>
  maps.find(map => rangeContains(map.coverage, year))
