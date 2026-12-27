/**
 * The quizzes that end with a score to share. The street quiz has one per area.
 */
export const SCORED_QUIZZES = ['geschiedenis', 'straten-blaasveld', 'straten-groot-blaasveld'] as const

export type ScoredQuiz = typeof SCORED_QUIZZES[number]

/**
 * The outcome of one round: how many of the questions were answered correctly.
 */
export type QuizResult = {
  readonly quiz: ScoredQuiz
  readonly correct: number
  readonly total: number
}

export type Rating = 'perfect' | 'good' | 'fair' | 'low'

// Up to three digits: these come from a URL that anyone can change.
const SCORE_PATTERN = /^(\d{1,3})-op-(\d{1,3})$/

/**
 * How good a result is, in words.
 * @param correct - The number of correct answers.
 * @param total - The number of questions.
 */
export function rateResult(correct: number, total: number): Rating {
  if (correct === total) {
    return 'perfect'
  }
  if (correct >= total * 0.7) {
    return 'good'
  }
  return correct >= total * 0.4 ? 'fair' : 'low'
}

/**
 * The page of a result, e.g. "/quiz/resultaat/geschiedenis/25-op-33".
 * @param result - The result.
 */
export function resultPath({ quiz, correct, total }: QuizResult) {
  return `/quiz/resultaat/${quiz}/${correct}-op-${total}` as const
}

/**
 * Reads a result back from the segments of its page, or nothing if they make no sense.
 * @param quiz - The quiz segment.
 * @param score - The score segment, e.g. "25-op-33".
 */
export function parseResult(quiz: string, score: string): QuizResult | undefined {
  const scoredQuiz = SCORED_QUIZZES.find(candidate => candidate === quiz)
  const match = SCORE_PATTERN.exec(score)
  if (!scoredQuiz || !match) {
    return undefined
  }
  const correct = Number(match[1])
  const total = Number(match[2])
  if (total === 0 || correct > total) {
    return undefined
  }
  return { quiz: scoredQuiz, correct, total }
}
