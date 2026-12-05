import { neighboursOf, type StoryRepository } from '../domain'

/**
 * Use case: read one story, with links to the stories before and after it.
 * @param repository - The story collection.
 * @param slug - The story to read.
 */
export const readStory = async (repository: StoryRepository, slug: string) => {
  const story = await repository.findBySlug(slug)
  if (!story) {
    return undefined
  }
  return { story, ...neighboursOf(await repository.findAll(), story.id) }
}
