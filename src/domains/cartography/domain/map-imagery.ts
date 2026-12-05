import type { Reconstruction } from './reconstruction'
import type { TileSource } from './tile-source'

/**
 * What a map is drawn with: a surveyed map served as tiles, or a reconstruction made for this site.
 */
export type MapImagery =
  | { readonly type: 'tiles', readonly tiles: TileSource }
  | { readonly type: 'reconstruction', readonly reconstruction: Reconstruction }
