import Link from 'next/link'
import type { Person } from '@/domains/people/domain'
import { lifeSpan } from './life-dates'

/**
 * A preview of a person, linking to their page.
 */
export function PersonCard({ person }: { person: Person }) {
  return (
    <article className="group relative flex h-full flex-col parchment-sheet rounded-sm p-6 transition hover:-translate-y-1">
      <p className="text-xs font-semibold tracking-wider text-moss uppercase">{person.role}</p>
      <h2 className="mt-2 text-2xl font-semibold group-hover:text-brick">
        <Link href={`/wie-is-wie/${person.slug}`} className="after:absolute after:inset-0">{person.name}</Link>
      </h2>
      <p className="font-serif text-gold">{lifeSpan(person)}</p>
      <p className="mt-2 flex-1 text-ink-soft">{person.summary}</p>
    </article>
  )
}
