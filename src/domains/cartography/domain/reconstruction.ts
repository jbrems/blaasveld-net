import type { Coordinates } from '@/domains/shared/domain'

/**
 * The geographic rectangle a reconstructed map covers.
 */
export interface Bounds {
  readonly south: number
  readonly west: number
  readonly north: number
  readonly east: number
}

export type AreaStyle = 'water' | 'tidal-flat' | 'marsh' | 'dune' | 'forest' | 'heath' | 'moat' | 'settlement'

export type LineStyle = 'river' | 'stream' | 'road' | 'track' | 'dyke' | 'canal'

export type SymbolKind = 'castle' | 'motte' | 'church' | 'chapel' | 'house' | 'hut' | 'barrow' | 'tree'

/**
 * One element of a reconstructed map, drawn in real-world coordinates.
 */
export type MapFeature =
  | { readonly type: 'area', readonly style: AreaStyle, readonly points: readonly Coordinates[] }
  | { readonly type: 'line', readonly style: LineStyle, readonly points: readonly Coordinates[] }
  | { readonly type: 'symbol', readonly symbol: SymbolKind, readonly position: Coordinates }
  | { readonly type: 'label', readonly text: string, readonly position: Coordinates, readonly emphasis?: 'large' | 'water' }

/**
 * A map drawn for this site for a period before the first surveyed maps, based on what is known
 * of the landscape and the settlement at the time.
 */
export interface Reconstruction {
  readonly bounds: Bounds
  readonly features: readonly MapFeature[]
}
