import type { HistoryQuestionRepository } from '../domain'
import { HISTORY_QUESTIONS } from './history-questions.data'

/**
 * Serves the history questions that ship with the site.
 */
export const inMemoryHistoryQuestionRepository: HistoryQuestionRepository = {
  findAll: async () => HISTORY_QUESTIONS,
}
