import { readSearchParameter, writeSearchParameter } from '@/ui/common/search-parameter'

const PARAMETER = 'straat'

/**
 * The street selected in the address bar, e.g. `?straat=kebbinglei`.
 */
export const readSelectedStreet = () => readSearchParameter(PARAMETER)

/**
 * Keeps the selected street in the address bar, so the page can be shared or bookmarked on that street.
 * @param streetId - The selected street, or nothing to clear it.
 */
export const writeSelectedStreet = (streetId: string | undefined) => writeSearchParameter(PARAMETER, streetId)
