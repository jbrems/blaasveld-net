const RECORD_KEY = 'blaasveld:straten:record:alle'

/**
 * Saves the score of a finished round and returns the record so far.
 * The record lives in local storage, so it never leaves the player's browser.
 * @param score - The score of the finished round.
 */
export const saveRecord = (score: number) => {
  try {
    const previous = Number(window.localStorage.getItem(RECORD_KEY) ?? 0)
    if (score > previous) {
      window.localStorage.setItem(RECORD_KEY, String(score))
    }
    return { best: Math.max(previous, score), isNew: score > previous && score > 0 }
  } catch {
    return { best: score, isNew: false }
  }
}
