import type { FunFactRepository } from '../domain'
import { FUN_FACTS } from './fun-facts.data'

/**
 * Serves the fun facts that ship with the site.
 */
export const inMemoryFunFactRepository: FunFactRepository = {
  findAll: async () => FUN_FACTS,
}
