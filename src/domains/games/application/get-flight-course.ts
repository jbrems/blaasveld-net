import type { GameRepository } from '../domain'

/**
 * Use case: get the rings of the crop duster game.
 * @param repository - The game collection.
 */
export async function getFlightCourse(repository: GameRepository) {
  return repository.getFlightCourse()
}
