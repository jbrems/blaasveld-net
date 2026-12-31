import type { Metadata } from 'next'
import { fetchGames } from '@/composition/games'
import { fetchQuizzes } from '@/composition/quiz'
import { PageIntro } from '@/ui/common/page-intro'
import { SectionHeading } from '@/ui/common/section-heading'
import { COPY } from '@/ui/copy'
import { GameCard } from '@/ui/games/game-card'
import { QuizCard } from '@/ui/quiz/quiz-card'

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI']

export const metadata: Metadata = {
  title: COPY.games.eyebrow,
  description: COPY.games.description,
  alternates: { canonical: '/spellen' },
}

/**
 * Every game and every quiz.
 */
export default async function GamesPage() {
  const [games, quizzes] = await Promise.all([fetchGames(), fetchQuizzes()])
  return (
    <>
      <PageIntro eyebrow={COPY.games.eyebrow} title={COPY.games.title}>
        <p>{COPY.games.lead}</p>
      </PageIntro>
      <section className="container-page pt-3" aria-labelledby="spellen">
        <SectionHeading id="spellen" title={COPY.games.gamesTitle} />
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {games.map(game => <li key={game.slug}><GameCard game={game} /></li>)}
        </ul>
      </section>
      <section className="container-page pt-16" aria-labelledby="quizzen">
        <SectionHeading id="quizzen" title={COPY.games.quizzesTitle} />
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz, index) => (
            <li key={quiz.slug}><QuizCard quiz={quiz} numeral={NUMERALS[index] ?? ''} /></li>
          ))}
        </ul>
      </section>
    </>
  )
}
