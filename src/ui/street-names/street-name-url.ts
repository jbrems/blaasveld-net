const PARAMETER = 'straat'

/**
 * The street selected in the address bar, e.g. `?straat=kebbinglei`.
 */
export const readSelectedStreet = () => new URLSearchParams(window.location.search).get(PARAMETER) ?? undefined

/**
 * Keeps the selected street in the address bar, so the page can be shared or bookmarked on that street.
 * @param streetId - The selected street, or nothing to clear it.
 */
export const writeSelectedStreet = (streetId: string | undefined) => {
  const url = new URL(window.location.href)
  if (streetId) {
    url.searchParams.set(PARAMETER, streetId)
  }
  else {
    url.searchParams.delete(PARAMETER)
  }
  window.history.replaceState(null, '', url)
}
