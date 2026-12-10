import type { QuizRepository } from '../domain'
import { QUIZZES } from './quizzes.data'

/**
 * Serves the quizzes that ship with the site.
 */
export const inMemoryQuizRepository: QuizRepository = {
  findAll: async () => QUIZZES,
}
