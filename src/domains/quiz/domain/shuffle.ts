/**
 * A shuffled copy of the items.
 * @param items - The items to shuffle.
 * @param random - A source of random numbers in [0, 1).
 */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random) {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const swapped = shuffled[i]!
    shuffled[i] = shuffled[j]!
    shuffled[j] = swapped
  }
  return shuffled
}
