import type { Person } from './person'

/**
 * Port for the collection of people.
 */
export interface PersonRepository {
  findAll(): Promise<readonly Person[]>
  findBySlug(slug: string): Promise<Person | undefined>
}
