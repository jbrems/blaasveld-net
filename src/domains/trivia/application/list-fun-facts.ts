import type { FunFactRepository } from '../domain'

/**
 * Use case: list every fun fact.
 * @param repository - The fun fact collection.
 */
export const listFunFacts = async (repository: FunFactRepository) => [...await repository.findAll()]
