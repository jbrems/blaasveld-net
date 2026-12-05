import { orderStories, type StoryRepository } from '../domain'

/**
 * Use case: list all stories in chronological order.
 * @param repository - The story collection.
 */
export const listStories = async (repository: StoryRepository) => orderStories(await repository.findAll())
