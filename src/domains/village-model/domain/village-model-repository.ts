import type { VillageModel } from './village-model'

/**
 * Port for the 3D model of the village centre.
 */
export interface VillageModelRepository {
  get(): Promise<VillageModel>
}
