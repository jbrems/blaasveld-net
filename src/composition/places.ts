import { cacheLife } from 'next/cache'
import { listNamedPlaces } from '@/domains/places/application'
import { inMemoryNamedPlaceRepository } from '@/domains/places/infrastructure/in-memory-named-place-repository'

/**
 * Every notable place, alphabetically.
 */
export async function fetchNamedPlaces() {
  'use cache'
  cacheLife('max')
  return listNamedPlaces(inMemoryNamedPlaceRepository)
}
