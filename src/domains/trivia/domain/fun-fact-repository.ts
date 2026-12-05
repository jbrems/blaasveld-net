import type { FunFact } from './fun-fact'

/**
 * Port for the collection of fun facts.
 */
export interface FunFactRepository {
  findAll(): Promise<readonly FunFact[]>
}
