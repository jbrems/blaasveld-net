import { cacheLife } from 'next/cache'
import { findStory, listStories, readStory } from '@/domains/storytelling/application'
import { inMemoryStoryRepository } from '@/domains/storytelling/infrastructure/in-memory-story-repository'

/**
 * All stories in chronological order.
 */
export const fetchStories = async () => {
  'use cache'
  cacheLife('max')
  return listStories(inMemoryStoryRepository)
}

/**
 * One story with its neighbours.
 * @param slug - The story to fetch.
 */
export const fetchStory = async (slug: string) => {
  'use cache'
  cacheLife('max')
  return readStory(inMemoryStoryRepository, slug)
}

/**
 * A story by its stable identifier.
 * @param id - The story identifier.
 */
export const fetchStoryById = async (id: string) => {
  'use cache'
  cacheLife('max')
  return findStory(inMemoryStoryRepository, id)
}
