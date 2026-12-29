import { isExplorable, type HistoricalMapRepository } from '../domain'

/**
 * Use case: list every map that can be explored, oldest period first.
 * @param repository - The map catalogue.
 */
export const listMaps = async (repository: HistoricalMapRepository) => {
  const maps = await repository.findAll()
  return maps.filter(isExplorable).sort((a, b) => a.referenceYear - b.referenceYear)
}
