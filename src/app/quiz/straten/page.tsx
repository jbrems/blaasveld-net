import type { Metadata } from 'next'
import { fetchStreetMap } from '@/composition/quiz'
import { STREET_QUIZ_AREAS, type StreetMap, type StreetQuizArea } from '@/domains/quiz/domain'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { StreetQuiz } from '@/ui/quiz/street-quiz/street-quiz'

export const metadata: Metadata = {
  title: COPY.quiz.streets.title,
  description: COPY.quiz.streets.description,
  alternates: { canonical: '/quiz/straten' },
}

/**
 * The street quiz: find the streets of Blaasveld or Groot Blaasveld on a map without names.
 */
export default async function StreetQuizPage() {
  const entries = await Promise.all(STREET_QUIZ_AREAS.map(async area => [area, await fetchStreetMap(area)] as const))
  const streetMaps = Object.fromEntries(entries) as Record<StreetQuizArea, StreetMap>
  return (
    <>
      <PageIntro eyebrow={COPY.quiz.eyebrow} title={COPY.quiz.streets.title}>
        <p>{COPY.quiz.streets.lead}</p>
      </PageIntro>
      <StreetQuiz streetMaps={streetMaps} />
    </>
  )
}
