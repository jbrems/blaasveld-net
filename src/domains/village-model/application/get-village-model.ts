import type { VillageModelRepository } from '../domain'

/**
 * Use case: the 3D model of Groot Blaasveld.
 */
export async function getVillageModel(repository: VillageModelRepository) {
  return repository.get()
}
