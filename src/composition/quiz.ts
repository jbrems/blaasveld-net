import { cacheLife } from 'next/cache'
import { getStreetMap, listHistoryQuestions, listQuizzes } from '@/domains/quiz/application'
import type { StreetQuizArea } from '@/domains/quiz/domain'
import { inMemoryHistoryQuestionRepository } from '@/domains/quiz/infrastructure/in-memory-history-question-repository'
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
 * Every question of the history quiz.
 */
export async function fetchHistoryQuestions() {
  'use cache'
  cacheLife('max')
  return listHistoryQuestions(inMemoryHistoryQuestionRepository)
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
