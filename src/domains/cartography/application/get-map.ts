import { isExplorable, type HistoricalMapRepository } from '../domain'

/**
 * Use case: get one map that can be explored.
 * @param repository - The map catalogue.
 * @param slug - The map to get.
 */
export const getMap = async (repository: HistoricalMapRepository, slug: string) => {
  const map = await repository.findBySlug(slug)
  return map && isExplorable(map) ? map : undefined
}
