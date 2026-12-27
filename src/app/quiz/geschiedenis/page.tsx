import type { Metadata } from 'next'
import { fetchHistoryQuestions } from '@/composition/quiz'
import { fetchStories } from '@/composition/storytelling'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { HistoryQuiz } from '@/ui/quiz/history-quiz/history-quiz'

export const metadata: Metadata = {
  title: COPY.quiz.history.title,
  description: COPY.quiz.history.description,
  alternates: { canonical: '/quiz/geschiedenis' },
}

/**
 * The history quiz: multiple choice questions about nine centuries of Blaasveld.
 */
export default async function HistoryQuizPage() {
  const [questions, stories] = await Promise.all([fetchHistoryQuestions(), fetchStories()])
  const storySlugs = Object.fromEntries(stories.map(story => [story.id, story.slug]))
  return (
    <>
      <PageIntro eyebrow={COPY.quiz.eyebrow} title={COPY.quiz.history.title}>
        <p>{COPY.quiz.history.lead}</p>
      </PageIntro>
      <HistoryQuiz questions={questions} storySlugs={storySlugs} />
    </>
  )
}
