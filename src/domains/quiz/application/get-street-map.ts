import type { StreetMapRepository, StreetQuizArea } from '../domain'

/**
 * Use case: the map of the streets of a quiz area.
 * @param repository - The street map source.
 * @param area - The quiz area.
 */
export const getStreetMap = async (repository: StreetMapRepository, area: StreetQuizArea) => repository.get(area)
