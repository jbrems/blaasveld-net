import type { NamedPlace } from '@/domains/places/domain'

/** The bridge, the church and the castles; the chapels have a kind of their own. */
const PLACE_IDS: ReadonlySet<string> = new Set([
  'vredesbrug',
  'sint-amanduskerk',
  'kasteeldomein',
  'kasteel-ten-berg',
  'bel-air',
])

/**
 * Whether a place has a pin on the old maps: only the landmarks that help to find your way.
 * @param place - The place.
 */
export const isShownOnOldMaps = (place: NamedPlace) => place.kind === 'chapel' || PLACE_IDS.has(place.id)
