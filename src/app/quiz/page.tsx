import type { Metadata } from 'next'
import { fetchQuizzes } from '@/composition/quiz'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { QuizCard } from '@/ui/quiz/quiz-card'

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI']

export const metadata: Metadata = {
  title: COPY.quiz.eyebrow,
  description: COPY.quiz.description,
  alternates: { canonical: '/quiz' },
}

/**
 * Every quiz.
 */
export default async function QuizPage() {
  const quizzes = await fetchQuizzes()
  return (
    <>
      <PageIntro eyebrow={COPY.quiz.eyebrow} title={COPY.quiz.title}>
        <p>{COPY.quiz.lead}</p>
      </PageIntro>
      <ul className="container-page grid gap-x-8 gap-y-10 pt-3 sm:grid-cols-2 lg:grid-cols-3">
        {quizzes.map((quiz, index) => (
          <li key={quiz.slug}><QuizCard quiz={quiz} numeral={NUMERALS[index] ?? ''} /></li>
        ))}
      </ul>
    </>
  )
}
