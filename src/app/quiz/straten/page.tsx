import type { Metadata } from 'next'
import { fetchStreetMap } from '@/composition/quiz'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { StreetQuiz } from '@/ui/quiz/street-quiz/street-quiz'

export const metadata: Metadata = {
  title: COPY.quiz.streets.title,
  description: COPY.quiz.streets.description,
  alternates: { canonical: '/quiz/straten' },
}

/**
 * The street quiz: find the streets of Blaasveld on a map without names.
 */
export default async function StreetQuizPage() {
  const streetMap = await fetchStreetMap()
  return (
    <>
      <PageIntro eyebrow={COPY.quiz.eyebrow} title={COPY.quiz.streets.title}>
        <p>{COPY.quiz.streets.lead}</p>
      </PageIntro>
      <StreetQuiz streetMap={streetMap} />
    </>
  )
}
