import type { VillageModelRepository } from '../domain'

/**
 * Use case: the 3D model of the village centre.
 */
export async function getVillageModel(repository: VillageModelRepository) {
  return repository.get()
}
