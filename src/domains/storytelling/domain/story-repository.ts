import type { Story } from './story'

/**
 * Port for the collection of stories.
 */
export interface StoryRepository {
  findAll(): Promise<readonly Story[]>
  findBySlug(slug: string): Promise<Story | undefined>
  findById(id: string): Promise<Story | undefined>
}
