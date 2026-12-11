import { cacheLife } from 'next/cache'
import { listStreetNames } from '@/domains/street-names/application'
import { inMemoryStreetNameRepository } from '@/domains/street-names/infrastructure/in-memory-street-name-repository'

/**
 * Every street whose name is explained, alphabetically.
 */
export const fetchStreetNames = async () => {
  'use cache'
  cacheLife('max')
  return listStreetNames(inMemoryStreetNameRepository)
}
