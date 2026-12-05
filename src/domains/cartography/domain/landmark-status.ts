import type { Landmark } from './landmark'

export type LandmarkStatus = 'standing' | 'lost' | 'not-yet'

const isBuiltBy = (landmark: Landmark, year: number) => landmark.existence.from.value <= year

const isGoneBy = (landmark: Landmark, year: number) =>
  landmark.existence.until !== undefined && landmark.existence.until.value < year

/**
 * Tells whether a landmark stood, had disappeared or did not exist yet in a given year.
 * @param landmark - The landmark.
 * @param year - The calendar year.
 */
export const landmarkStatusAt = (landmark: Landmark, year: number): LandmarkStatus => {
  if (!isBuiltBy(landmark, year)) {
    return 'not-yet'
  }
  return isGoneBy(landmark, year) ? 'lost' : 'standing'
}
