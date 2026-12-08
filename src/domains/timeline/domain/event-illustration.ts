/**
 * A coat of arms the site draws itself, so it can follow the blazon from the sources.
 */
export type CoatOfArms = 'pipenpoy' | 'tencke'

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
 * An existing picture, such as an old engraving or a photo, with the credit its license asks for.
 */
export interface Picture {
  readonly src: string
  readonly width: number
  readonly height: number
  readonly alt: string
  readonly caption: string
  readonly credit: string
  readonly license: string
  readonly sourceUrl: string
  readonly crop?: PictureCrop
  /** CSS object-position for pictures taller than the frame, e.g. 'center 30%'. */
  readonly focus?: string
}

/**
 * A picture that tells an event better than a map of where it happened.
 */
export type EventIllustration =
  | { readonly kind: 'coat-of-arms', readonly arms: CoatOfArms }
  | { readonly kind: 'picture', readonly picture: Picture }
