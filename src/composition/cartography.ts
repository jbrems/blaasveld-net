import { cacheLife } from 'next/cache'
import { findMapForYear, getMap, listMaps } from '@/domains/cartography/application'
import { inMemoryHistoricalMapRepository } from '@/domains/cartography/infrastructure/in-memory-repositories'
import { placeById } from '@/domains/shared/infrastructure/gazetteer.data'

/**
 * All maps that can be explored, oldest period first.
 */
export const fetchMaps = async () => {
  'use cache'
  cacheLife('max')
  return listMaps(inMemoryHistoricalMapRepository)
}

/**
 * The towns at either end of the old maps, to find your way when zoomed out.
 */
export const fetchTowns = async () => {
  'use cache'
  cacheLife('max')
  return [placeById('dendermonde'), placeById('mechelen')]
}

/**
 * One map that can be explored.
 * @param slug - The map to fetch.
 */
export const fetchMap = async (slug: string) => {
  'use cache'
  cacheLife('max')
  return getMap(inMemoryHistoricalMapRepository, slug)
}

/**
 * The map that shows the village as it was in a given year.
 * @param year - The calendar year.
 */
export const fetchMapForYear = async (year: number) => {
  'use cache'
  cacheLife('max')
  return findMapForYear(inMemoryHistoricalMapRepository, year)
}
