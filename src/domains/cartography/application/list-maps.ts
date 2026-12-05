import type { HistoricalMapRepository } from '../domain'

/**
 * Use case: list every map, oldest period first.
 * @param repository - The map catalogue.
 */
export const listMaps = async (repository: HistoricalMapRepository) => {
  const maps = await repository.findAll()
  return [...maps].sort((a, b) => a.referenceYear - b.referenceYear)
}
