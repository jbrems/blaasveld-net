/**
 * A coat of arms or badge the site draws itself, so it can follow the description in the sources.
 */
export type DrawnEmblem = 'pipenpoy' | 'tencke' | 'chiro'

/**
 * The part of a picture to show, in pixels of the source image.
 */
export interface PictureCrop {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/**
 * An existing picture, such as an old engraving or a photo, with the credit its license asks for. Our own photos have no license or source link.
 */
export interface Picture {
  readonly src: string
  readonly width: number
  readonly height: number
  readonly alt: string
  readonly caption: string
  readonly credit: string
  readonly license?: string
  readonly sourceUrl?: string
  readonly crop?: PictureCrop
  /** CSS object-position for pictures taller than the frame, e.g. 'center 30%'. */
  readonly focus?: string
  /** A logo with a transparent background needs a white frame to stay readable on the dark theme. */
  readonly whiteBackground?: boolean
}

/**
 * A picture that tells an event better than a map of where it happened.
 */
export type EventIllustration =
  | { readonly kind: 'drawn', readonly emblem: DrawnEmblem }
  | { readonly kind: 'picture', readonly picture: Picture }
