import { cacheLife } from 'next/cache'
import { getStreetMap, listQuizzes } from '@/domains/quiz/application'
import type { StreetQuizArea } from '@/domains/quiz/domain'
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
 * The unlabelled map of the streets of a quiz area.
 * @param area - The quiz area.
 */
export const fetchStreetMap = async (area: StreetQuizArea) => {
  'use cache'
  cacheLife('max')
  return getStreetMap(inMemoryStreetMapRepository, area)
}
