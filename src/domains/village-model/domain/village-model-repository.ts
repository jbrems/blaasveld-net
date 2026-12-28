import type { VillageModel } from './village-model'

/**
 * Port for the 3D model of Groot Blaasveld.
 */
export interface VillageModelRepository {
  get(): Promise<VillageModel>
}
