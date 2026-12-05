import type { StoryRepository } from '../domain'

/**
 * Use case: find a story by its stable identifier, e.g. to link to it from the timeline.
 * @param repository - The story collection.
 * @param id - The story identifier.
 */
export const findStory = async (repository: StoryRepository, id: string) => repository.findById(id)
