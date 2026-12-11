import type { PersonRepository } from '../domain'

/**
 * Use case: find a person by the slug in their URL.
 * @param repository - The people collection.
 * @param slug - The person's slug.
 */
export const findPerson = async (repository: PersonRepository, slug: string) => repository.findBySlug(slug)
