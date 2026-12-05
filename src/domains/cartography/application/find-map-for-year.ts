import { mapCoveringYear, type HistoricalMapRepository } from '../domain'

/**
 * Use case: pick the map that shows the village as it was in a given year, e.g. for a timeline event.
 * @param repository - The map catalogue.
 * @param year - The calendar year.
 */
export const findMapForYear = async (repository: HistoricalMapRepository, year: number) =>
  mapCoveringYear(await repository.findAll(), year)
