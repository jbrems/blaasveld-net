import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { fetchPeople, fetchPersonPage } from '@/composition/people'
import { SectionPlaceholder } from '@/ui/layout/section-placeholder'
import { PersonArticle } from '@/ui/people/person-article'

type Props = PageProps<'/wie-is-wie/[persoon]'>

/**
 * Every person is rendered at build time.
 */
export const generateStaticParams = async () => (await fetchPeople()).map(person => ({ persoon: person.slug }))

/**
 * Titles the page after the person.
 * @param props - The route props.
 */
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const page = await fetchPersonPage((await params).persoon)
  if (!page) {
    return {}
  }
  return { title: page.person.name, description: page.person.summary, alternates: { canonical: `/wie-is-wie/${page.person.slug}` } }
}

async function PersonContent({ params }: Props) {
  const page = await fetchPersonPage((await params).persoon)
  if (!page) {
    notFound()
  }
  return <PersonArticle {...page} />
}

/**
 * One person after whom a street is named, streamed behind a placeholder so navigation stays instant.
 */
export default function PersonPage(props: Props) {
  return (
    <Suspense fallback={<SectionPlaceholder section="people" />}>
      <PersonContent {...props} />
    </Suspense>
  )
}
