/**
 * What the site needs to recognise a person in a text: the slug to link to and the names to look for.
 */
export interface MentionTarget {
  readonly slug: string
  readonly aliases: readonly string[]
}

/**
 * A piece of text, linked to a person when it names one.
 */
export interface TextSegment {
  readonly text: string
  readonly slug?: string
}

interface Match {
  readonly start: number
  readonly end: number
  readonly slug: string
}

const LETTER = /\p{L}/u

const isLetter = (character: string | undefined) => character !== undefined && LETTER.test(character)

/** Finds an alias as a whole word or phrase: "Boon" must not match inside "Boonstraat". */
const findWhole = (text: string, alias: string) => {
  let index = text.indexOf(alias)
  while (index !== -1) {
    if (!isLetter(text[index - 1]) && !isLetter(text[index + alias.length])) {
      return index
    }
    index = text.indexOf(alias, index + 1)
  }
  return -1
}

/** The first place in the text that names the target, trying the longest alias first. */
const firstMatch = (text: string, target: MentionTarget): Match | undefined => {
  const aliases = [...target.aliases].sort((a, b) => b.length - a.length)
  for (const alias of aliases) {
    const start = findWhole(text, alias)
    if (start !== -1) {
      return { start, end: start + alias.length, slug: target.slug }
    }
  }
  return undefined
}

const overlaps = (match: Match, taken: readonly Match[]) => taken.some(other => match.start < other.end && other.start < match.end)

/**
 * Splits a text into plain pieces and pieces that name a person, so the names can link to their pages.
 * Each person is linked once, at the first mention: a paragraph full of links reads badly.
 * @param text - The text to scan.
 * @param targets - The people to look for.
 * @param excludeSlug - A person not to link, e.g. on their own page.
 */
export const splitMentions = (text: string, targets: readonly MentionTarget[], excludeSlug?: string): TextSegment[] => {
  const matches: Match[] = []
  for (const target of targets) {
    if (target.slug === excludeSlug) {
      continue
    }
    const match = firstMatch(text, target)
    if (match && !overlaps(match, matches)) {
      matches.push(match)
    }
  }
  matches.sort((a, b) => a.start - b.start)

  const segments: TextSegment[] = []
  let position = 0
  for (const match of matches) {
    if (match.start > position) {
      segments.push({ text: text.slice(position, match.start) })
    }
    segments.push({ text: text.slice(match.start, match.end), slug: match.slug })
    position = match.end
  }
  if (position < text.length) {
    segments.push({ text: text.slice(position) })
  }
  return segments
}

/**
 * Whether a text names the target.
 * @param text - The text to scan.
 * @param target - The person to look for.
 */
export const mentions = (text: string, target: MentionTarget) => firstMatch(text, target) !== undefined
