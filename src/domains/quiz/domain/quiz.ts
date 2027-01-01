import type { Slug } from '@/domains/shared/domain'

/**
 * One of the quizzes on the site.
 */
export interface Quiz {
  readonly slug: Slug
  readonly title: string
  readonly description: string
  readonly picture: string
}
