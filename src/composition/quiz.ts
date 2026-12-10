import { cacheLife } from 'next/cache'
import { getStreetMap, listQuizzes } from '@/domains/quiz/application'
import { inMemoryQuizRepository } from '@/domains/quiz/infrastructure/in-memory-quiz-repository'
import { inMemoryStreetMapRepository } from '@/domains/quiz/infrastructure/in-memory-street-map-repository'

/**
 * Every quiz.
 */
export const fetchQuizzes = async () => {
  'use cache'
  cacheLife('max')
  return listQuizzes(inMemoryQuizRepository)
}

/**
 * The unlabelled map of the streets of Blaasveld.
 */
export const fetchStreetMap = async () => {
  'use cache'
  cacheLife('max')
  return getStreetMap(inMemoryStreetMapRepository)
}
