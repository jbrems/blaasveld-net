import { readSearchParameter, writeSearchParameter } from '@/ui/common/search-parameter'

const PARAMETER = 'plek'

/**
 * The place selected in the address bar, e.g. `?plek=scheyvaertshof`.
 */
export function readSelectedPlace() {
  return readSearchParameter(PARAMETER)
}

/**
 * Keeps the selected place in the address bar, so the page can be shared or bookmarked on that place.
 * @param placeId - The selected place, or nothing to clear it.
 */
export function writeSelectedPlace(placeId: string | undefined) {
  writeSearchParameter(PARAMETER, placeId)
}
