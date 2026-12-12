import { orderPlaces, type NamedPlaceRepository } from '../domain'

/**
 * Use case: every notable place, alphabetically.
 * @param repository - The place collection.
 */
export async function listNamedPlaces(repository: NamedPlaceRepository) {
  return orderPlaces(await repository.findAll())
}
