/**
 * What the street name panel needs to link to a person's page.
 */
export type PersonLink = {
  readonly id: string
  readonly slug: string
  readonly name: string
}

/**
 * What the street name panel needs to point to a place the street is named after.
 */
export type PlaceLink = {
  readonly id: string
  readonly name: string
  readonly streetIds: readonly string[]
}
