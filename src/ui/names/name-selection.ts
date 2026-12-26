/**
 * What is picked on the names map: a street whose name is explained, or a notable place.
 */
export type NameSelection = {
  readonly kind: 'street' | 'place'
  readonly id: string
}

/**
 * Whether two selections pick the same street or place.
 */
export const sameSelection = (a: NameSelection | undefined, b: NameSelection | undefined) =>
  a?.kind === b?.kind && a?.id === b?.id
