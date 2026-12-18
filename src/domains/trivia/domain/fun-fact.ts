import type { Source } from '@/domains/shared/domain'

export const FACT_CATEGORIES = ['numbers', 'nature', 'people', 'quirky', 'names'] as const

export type FactCategory = typeof FACT_CATEGORIES[number]

/**
 * A short, surprising piece of village history.
 */
export interface FunFact {
  readonly id: string
  readonly category: FactCategory
  readonly headline: string
  readonly detail: string
  readonly sources: readonly Source[]
}

/**
 * Keeps only the facts of one category, or all facts when no category is given.
 * @param facts - All facts.
 * @param category - The category to keep.
 */
export const filterByCategory = (facts: readonly FunFact[], category?: FactCategory) =>
  category ? facts.filter(fact => fact.category === category) : [...facts]
