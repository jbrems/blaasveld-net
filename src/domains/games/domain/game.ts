import type { Slug } from '@/domains/shared/domain'

/**
 * One of the games on the site.
 */
export interface Game {
  readonly slug: Slug
  readonly title: string
  readonly description: string
  readonly picture: string
}
