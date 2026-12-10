import type { Quiz } from './quiz'

/**
 * Port for the collection of quizzes.
 */
export interface QuizRepository {
  findAll(): Promise<readonly Quiz[]>
}
