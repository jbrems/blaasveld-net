import { cacheLife } from 'next/cache'
import { listFunFacts } from '@/domains/trivia/application'
import { inMemoryFunFactRepository } from '@/domains/trivia/infrastructure/in-memory-fun-fact-repository'

/**
 * Every fun fact.
 */
export const fetchFunFacts = async () => {
  'use cache'
  cacheLife('max')
  return listFunFacts(inMemoryFunFactRepository)
}
