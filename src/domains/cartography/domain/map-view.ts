import type { HistoricalMap } from './historical-map'
import type { Landmark } from './landmark'
import { landmarkStatusAt, type LandmarkStatus } from './landmark-status'

/**
 * A landmark as it appears on a specific map.
 */
export interface PlacedLandmark {
  readonly landmark: Landmark
  readonly status: Exclude<LandmarkStatus, 'not-yet'>
}

/**
 * Everything needed to show one period on the map.
 */
export interface MapView {
  readonly map: HistoricalMap
  readonly landmarks: readonly PlacedLandmark[]
}

const placeLandmark = (landmark: Landmark, year: number) => ({ landmark, status: landmarkStatusAt(landmark, year) })

const isPlaced = (candidate: { status: LandmarkStatus }): candidate is PlacedLandmark => candidate.status !== 'not-yet'

/**
 * Builds the view of a map: only landmarks that existed by its reference year are shown.
 * @param map - The historical map.
 * @param landmarks - All known landmarks.
 */
export const buildMapView = (map: HistoricalMap, landmarks: readonly Landmark[]): MapView => ({
  map,
  landmarks: landmarks.map(landmark => placeLandmark(landmark, map.referenceYear)).filter(isPlaced),
})
