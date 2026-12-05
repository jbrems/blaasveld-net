import { buildMapView, type HistoricalMapRepository, type LandmarkRepository } from '../domain'

/**
 * The repositories the map view draws on.
 */
export interface MapSources {
  readonly maps: HistoricalMapRepository
  readonly landmarks: LandmarkRepository
}

/**
 * Use case: show one map together with the landmarks of its time.
 * @param sources - The map catalogue and landmark register.
 * @param slug - The map to show.
 */
export const getMapView = async (sources: MapSources, slug: string) => {
  const map = await sources.maps.findBySlug(slug)
  if (!map) {
    return undefined
  }
  return buildMapView(map, await sources.landmarks.findAll())
}
