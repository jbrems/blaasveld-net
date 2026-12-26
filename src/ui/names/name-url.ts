import { readSearchParameter, writeSearchParameter } from '@/ui/common/search-parameter'
import type { NameSelection } from './name-selection'

const PARAMETERS = { street: 'straat', place: 'plek' } as const satisfies Record<NameSelection['kind'], string>

/**
 * The street or place selected in the address bar, e.g. `?straat=kebbinglei` or `?plek=scheyvaertshof`.
 */
export function readSelectedName(): NameSelection | undefined {
  const street = readSearchParameter(PARAMETERS.street)
  if (street) return { kind: 'street', id: street }
  const place = readSearchParameter(PARAMETERS.place)
  if (place) return { kind: 'place', id: place }
  return undefined
}

/**
 * Keeps the selected street or place in the address bar, so the page can be shared or bookmarked on it.
 * @param selection - The selection, or nothing to clear it.
 */
export function writeSelectedName(selection: NameSelection | undefined) {
  writeSearchParameter(PARAMETERS.street, selection?.kind === 'street' ? selection.id : undefined)
  writeSearchParameter(PARAMETERS.place, selection?.kind === 'place' ? selection.id : undefined)
}
