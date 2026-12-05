/**
 * A URL-safe identifier.
 */
export type Slug = string & { readonly __brand: 'Slug' }

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Validates and brands a slug.
 * @param value - The raw string.
 */
export const slugOf = (value: string): Slug => {
  if (!SLUG_PATTERN.test(value)) {
    throw new Error(`Invalid slug: "${value}"`)
  }
  return value as Slug
}
