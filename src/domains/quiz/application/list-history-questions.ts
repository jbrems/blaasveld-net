import type { HistoryQuestionRepository } from '../domain'

/**
 * Use case: list every question of the history quiz.
 * @param repository - The question collection.
 */
export async function listHistoryQuestions(repository: HistoryQuestionRepository) {
  return [...await repository.findAll()]
}
