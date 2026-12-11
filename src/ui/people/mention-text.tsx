import Link from 'next/link'
import { splitMentions, type MentionTarget } from '@/domains/people/domain'

interface MentionTextProps {
  text: string
  targets: readonly MentionTarget[]
  /** A person not to link, e.g. on their own page. */
  excludeSlug?: string
}

/**
 * A text in which the names of people with their own page link to that page.
 * Works on the server and in client components alike: it only needs the targets.
 */
export function MentionText({ text, targets, excludeSlug }: MentionTextProps) {
  const segments = splitMentions(text, targets, excludeSlug)
  return segments.map((segment, index) => {
    if (!segment.slug) {
      return segment.text
    }
    return (
      <Link key={index} href={`/wie-is-wie/${segment.slug}`} className="underline decoration-gold/60 underline-offset-2 hover:text-brick hover:decoration-brick">
        {segment.text}
      </Link>
    )
  })
}
