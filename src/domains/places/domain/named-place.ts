import type { Coordinates, Source } from '@/domains/shared/domain'

/**
 * What kind of spot a place is.
 */
export type PlaceKind = 'building' | 'chapel' | 'monument' | 'trade' | 'estate' | 'wetland' | 'upland' | 'sport'

export const PLACE_KINDS: readonly PlaceKind[] = ['building', 'chapel', 'monument', 'trade', 'estate', 'wetland', 'upland', 'sport']

/**
 * How sure the sources are about where a name comes from.
 */
export type NameCertainty = 'known' | 'probable' | 'uncertain'

/**
 * Where a place name comes from, as far as anyone knows.
 */
export interface NameOrigin {
  readonly certainty: NameCertainty
  readonly text: string
}

/**
 * A notable place or building in Blaasveld, or one with a curious name, and its story.
 */
export interface NamedPlace {
  readonly id: string
  readonly name: string
  readonly kind: PlaceKind
  readonly position: Coordinates
  /** Whether the position is only roughly known. */
  readonly approximatePosition: boolean
  /** Where the name comes from; left out when there is nothing to tell, as for a town hall. */
  readonly nameOrigin?: NameOrigin
  readonly story: readonly string[]
  /** The oldest trace of the place in the sources, e.g. an old map. */
  readonly oldestTrace?: string
  /** Streets named after the place, by the id of the street on the street map. */
  readonly streetIds: readonly string[]
  readonly sources: readonly Source[]
}

/**
 * Orders places alphabetically, ignoring a leading article.
 * @param places - The places.
 */
export function orderPlaces(places: readonly NamedPlace[]) {
  return [...places].sort((a, b) => sortName(a).localeCompare(sortName(b), 'nl'))
}

function sortName(place: NamedPlace) {
  return place.name.replace(/^(de|het|'t) /i, '')
}
