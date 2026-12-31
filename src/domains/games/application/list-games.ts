import type { GameRepository } from '../domain'

/**
 * Use case: list every game.
 * @param repository - The game collection.
 */
export async function listGames(repository: GameRepository) {
  return [...await repository.findAll()]
}
