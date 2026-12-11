import { orderPeople, type PersonRepository } from '../domain'

/**
 * Use case: list everyone, from the earliest born to the latest.
 * @param repository - The people collection.
 */
export const listPeople = async (repository: PersonRepository) => orderPeople(await repository.findAll())
