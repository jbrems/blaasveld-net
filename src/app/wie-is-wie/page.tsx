import type { Metadata } from 'next'
import { fetchPeople } from '@/composition/people'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { PersonCard } from '@/ui/people/person-card'

export const metadata: Metadata = {
  title: COPY.people.eyebrow,
  description: COPY.people.description,
  alternates: { canonical: '/wie-is-wie' },
}

/**
 * Everyone after whom a street is named, from the earliest born to the latest.
 */
export default async function PeoplePage() {
  const people = await fetchPeople()
  return (
    <>
      <PageIntro eyebrow={COPY.people.eyebrow} title={COPY.people.title}>
        <p>{COPY.people.lead}</p>
      </PageIntro>
      <ul className="container-page grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {people.map(person => <li key={person.id}><PersonCard person={person} /></li>)}
      </ul>
    </>
  )
}
