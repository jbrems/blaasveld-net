import type { HistoryQuestion } from './history-quiz'

/**
 * Port for the questions of the history quiz.
 */
export interface HistoryQuestionRepository {
  findAll(): Promise<readonly HistoryQuestion[]>
}
