import type { PersonRepository } from '../domain'
import { PEOPLE } from './people.data'

/**
 * Serves the people that ship with the site.
 */
export const inMemoryPersonRepository: PersonRepository = {
  findAll: async () => PEOPLE,
  findBySlug: async slug => PEOPLE.find(person => person.slug === slug),
}
