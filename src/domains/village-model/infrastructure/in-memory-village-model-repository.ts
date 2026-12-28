import type { VillageModelRepository } from '../domain'
import { VILLAGE_MODEL } from './village-model.data'

/**
 * Serves the model that was built from open data by `scripts/fetch-village-model.mjs`.
 */
export const inMemoryVillageModelRepository: VillageModelRepository = {
  get: async () => VILLAGE_MODEL,
}
