/**
 * Saves the score of a finished round and returns the record so far for the same quiz.
 * The record lives in local storage, so it never leaves the player's browser.
 * @param key - The quiz, and its variant if it has any.
 * @param score - The score of the finished round.
 */
export function saveRecord(key: string, score: number) {
  const storageKey = `blaasveld:${key}`
  try {
    const previous = Number(window.localStorage.getItem(storageKey) ?? 0)
    if (score > previous) {
      window.localStorage.setItem(storageKey, String(score))
    }
    return { best: Math.max(previous, score), isNew: score > previous && score > 0 }
  } catch {
    return { best: score, isNew: false }
  }
}
