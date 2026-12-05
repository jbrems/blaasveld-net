import { cacheLife } from 'next/cache'
import { findMapForYear, getMapView, listMaps, type MapSources } from '@/domains/cartography/application'
import {
  inMemoryHistoricalMapRepository,
  inMemoryLandmarkRepository,
} from '@/domains/cartography/infrastructure/in-memory-repositories'

const sources: MapSources = { maps: inMemoryHistoricalMapRepository, landmarks: inMemoryLandmarkRepository }

/**
 * All maps, oldest period first.
 */
export const fetchMaps = async () => {
  'use cache'
  cacheLife('max')
  return listMaps(sources.maps)
}

/**
 * One map with the landmarks of its time.
 * @param slug - The map to fetch.
 */
export const fetchMapView = async (slug: string) => {
  'use cache'
  cacheLife('max')
  return getMapView(sources, slug)
}

/**
 * The map that shows the village as it was in a given year.
 * @param year - The calendar year.
 */
export const fetchMapForYear = async (year: number) => {
  'use cache'
  cacheLife('max')
  return findMapForYear(sources.maps, year)
}
