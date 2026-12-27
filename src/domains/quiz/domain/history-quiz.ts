import type { Source } from '@/domains/shared/domain'
import { shuffle } from './shuffle'

/**
 * A multiple choice question about the history of Blaasveld: one right answer and three wrong ones.
 */
export type HistoryQuestion = {
  readonly id: string
  readonly question: string
  readonly answer: string
  readonly wrongAnswers: readonly [string, string, string]
  /** What there is to learn, shown once the question is answered. */
  readonly explanation: string
  readonly sources: readonly Source[]
  /** The story that tells more about it. */
  readonly storyId?: string
}

/**
 * A question as it is asked in a round, with its four options in random order.
 */
export type AskedHistoryQuestion = HistoryQuestion & { readonly options: readonly string[] }

/**
 * Shuffles the questions into one round: every question, once, each with its options shuffled.
 * @param questions - Every question.
 */
export function drawHistoryRound(questions: readonly HistoryQuestion[]): AskedHistoryQuestion[] {
  return shuffle(questions).map(question => ({
    ...question,
    options: shuffle([question.answer, ...question.wrongAnswers]),
  }))
}
