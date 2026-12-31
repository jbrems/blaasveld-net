import type { GameRepository } from '../domain'

/**
 * Use case: get the route of the street race.
 * @param repository - The game collection.
 */
export async function getRaceRoute(repository: GameRepository) {
  return repository.getRaceRoute()
}
