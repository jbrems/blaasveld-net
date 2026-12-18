import type { Slug, Source, Year } from '@/domains/shared/domain'

export type StoryKind = 'history' | 'legend'

/**
 * A narrative about a person, place or event from the village past.
 * The id is stable across languages; the slug is the translated URL segment.
 */
export interface Story {
  readonly id: string
  readonly slug: Slug
  readonly title: string
  readonly teaser: string
  readonly kind: StoryKind
  readonly year: Year
  readonly paragraphs: readonly string[]
  readonly sources: readonly Source[]
}

const WORDS_PER_MINUTE = 200

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length

/**
 * Estimates how long a story takes to read, in whole minutes.
 * @param story - The story.
 */
export const readingMinutes = (story: Story) => {
  const words = story.paragraphs.reduce((total, paragraph) => total + countWords(paragraph), 0)
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
