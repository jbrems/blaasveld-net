import { orderStreetNames, type StreetNameRepository } from '../domain'

/**
 * Use case: every explained street name, alphabetically.
 * @param repository - The street name collection.
 */
export const listStreetNames = async (repository: StreetNameRepository) => orderStreetNames(await repository.findAll())
