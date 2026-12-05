import type { Coordinates } from './coordinates'

/**
 * A named spot in or around the village.
 */
export interface Place {
  readonly id: string
  readonly name: string
  readonly position: Coordinates
  readonly approximate: boolean
}
