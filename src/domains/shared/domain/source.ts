/**
 * Where a piece of history on the site comes from.
 */
export interface Source {
  /** The full reference, e.g. author, title and year. */
  readonly label: string
  /** A few words to show next to the text it supports. The full label is shown on hover. */
  readonly short?: string
  readonly url?: string
}
