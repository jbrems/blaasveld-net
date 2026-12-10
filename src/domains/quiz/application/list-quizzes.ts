import type { QuizRepository } from '../domain'

/**
 * Use case: list every quiz.
 * @param repository - The quiz collection.
 */
export const listQuizzes = async (repository: QuizRepository) => [...await repository.findAll()]
