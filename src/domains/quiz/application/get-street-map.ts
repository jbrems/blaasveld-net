import type { StreetMapRepository } from '../domain'

/**
 * Use case: the map of the streets of Blaasveld.
 * @param repository - The street map source.
 */
export const getStreetMap = async (repository: StreetMapRepository) => repository.get()
