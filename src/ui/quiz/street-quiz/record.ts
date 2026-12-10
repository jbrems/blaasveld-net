import type { StreetQuizArea } from '@/domains/quiz/domain'

const keyFor = (area: StreetQuizArea) => `blaasveld:straten:record:${area}`

/**
 * Saves the score of a finished round and returns the record so far for the same area.
 * The record lives in local storage, so it never leaves the player's browser.
 * @param area - The quiz area.
 * @param score - The score of the finished round.
 */
export const saveRecord = (area: StreetQuizArea, score: number) => {
  try {
    const previous = Number(window.localStorage.getItem(keyFor(area)) ?? 0)
    if (score > previous) {
      window.localStorage.setItem(keyFor(area), String(score))
    }
    return { best: Math.max(previous, score), isNew: score > previous && score > 0 }
  } catch {
    return { best: score, isNew: false }
  }
}
