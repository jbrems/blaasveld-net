import type { Metadata } from 'next'
import { fetchGames } from '@/composition/games'
import { fetchQuizzes } from '@/composition/quiz'
import { PageIntro } from '@/ui/common/page-intro'
import { COPY } from '@/ui/copy'
import { GameCard } from '@/ui/games/game-card'
import { QuizCard } from '@/ui/quiz/quiz-card'

export const metadata: Metadata = {
  title: COPY.games.eyebrow,
  description: COPY.games.description,
  alternates: { canonical: '/spellen' },
}

/**
 * Every quiz and every game.
 */
export default async function GamesPage() {
  const [games, quizzes] = await Promise.all([fetchGames(), fetchQuizzes()])
  return (
    <>
      <PageIntro eyebrow={COPY.games.eyebrow} title={COPY.games.title}>
        <p>{COPY.games.lead}</p>
      </PageIntro>
      <ul className="container-page grid gap-x-8 gap-y-10 pt-3 sm:grid-cols-2">
        {quizzes.map(quiz => <li key={quiz.slug}><QuizCard quiz={quiz} /></li>)}
        {games.map(game => <li key={game.slug}><GameCard game={game} /></li>)}
      </ul>
    </>
  )
}
