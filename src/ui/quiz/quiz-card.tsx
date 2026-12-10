import type { Route } from 'next'
import Link from 'next/link'
import type { Quiz } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'

/**
 * A quiz on the quiz landing page.
 */
export function QuizCard({ quiz, numeral }: { quiz: Quiz, numeral: string }) {
  return (
    <Link href={`/quiz/${quiz.slug}` as Route} className="group flex h-full flex-col parchment-scroll rounded-sm px-6 py-9 transition hover:-translate-y-1">
      <span aria-hidden className="font-serif text-3xl font-semibold text-gold">{numeral}</span>
      <h2 className="mt-4 text-2xl font-semibold group-hover:text-brick">{quiz.title}</h2>
      <p className="mt-2 flex-1 text-ink-soft">{quiz.description}</p>
      <span className="mt-6 self-start rounded-full bg-brick px-5 py-2 font-semibold text-parchment group-hover:bg-ink">{COPY.quiz.play} →</span>
    </Link>
  )
}
