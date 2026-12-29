import type { ElevationImage } from './elevation-image'
import type { Reconstruction } from './reconstruction'
import type { TileSource } from './tile-source'

/**
 * What a map is drawn with: a surveyed map served as tiles, a reconstruction made for this site, or a picture of the measured heights.
 */
export type MapImagery =
  | { readonly type: 'tiles', readonly tiles: TileSource }
  | { readonly type: 'reconstruction', readonly reconstruction: Reconstruction }
  | { readonly type: 'elevation', readonly elevation: ElevationImage }
