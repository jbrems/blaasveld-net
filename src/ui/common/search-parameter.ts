/**
 * A parameter of the address bar, e.g. `straat` in `?straat=kebbinglei`.
 * @param name - The parameter.
 */
export function readSearchParameter(name: string) {
  return new URLSearchParams(window.location.search).get(name) ?? undefined
}

/**
 * Keeps a selection in the address bar, so the page can be shared or bookmarked on it.
 * @param name - The parameter.
 * @param value - The selected value, or nothing to clear it.
 */
export function writeSearchParameter(name: string, value: string | undefined) {
  const url = new URL(window.location.href)
  if (value) {
    url.searchParams.set(name, value)
  }
  else {
    url.searchParams.delete(name)
  }
  window.history.replaceState(null, '', url)
}
