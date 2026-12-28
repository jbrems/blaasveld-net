import { cacheLife } from 'next/cache'
import { getVillageModel } from '@/domains/village-model/application'
import { inMemoryVillageModelRepository } from '@/domains/village-model/infrastructure/in-memory-village-model-repository'

/**
 * The 3D model of the village centre.
 */
export async function fetchVillageModel() {
  'use cache'
  cacheLife('max')
  return getVillageModel(inMemoryVillageModelRepository)
}
