import type { Street } from './street-map'

const BASE_POINTS = 100
const STREAK_BONUS = 25
const MAX_STREAK_BONUS = 100

/**
 * Points for a correct answer: a base score plus a bonus that grows with the streak of correct answers before it.
 * @param streak - The number of correct answers in a row before this one.
 */
export const pointsForCorrectAnswer = (streak: number) => BASE_POINTS + Math.min(streak * STREAK_BONUS, MAX_STREAK_BONUS)

/**
 * Shuffles the streets into the questions of one round: every street, once.
 * @param streets - Every street.
 * @param random - A source of random numbers in [0, 1).
 */
export const drawQuestions = (streets: readonly Street[], random: () => number = Math.random) => {
  const shuffled = [...streets]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const swapped = shuffled[i]!
    shuffled[i] = shuffled[j]!
    shuffled[j] = swapped
  }
  return shuffled
}
