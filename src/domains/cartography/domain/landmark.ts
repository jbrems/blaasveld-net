import type { Coordinates, YearRange } from '@/domains/shared/domain'

export type LandmarkKind = 'church' | 'castle' | 'chapel' | 'nature' | 'archaeology' | 'building' | 'memorial'

/**
 * A place in Blaasveld with a history, and the period during which it stood.
 */
export interface Landmark {
  readonly id: string
  readonly name: string
  readonly kind: LandmarkKind
  readonly position: Coordinates
  readonly approximatePosition: boolean
  readonly existence: YearRange
  readonly description: string
}
