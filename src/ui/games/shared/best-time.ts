export interface BestTime {
  seconds: number
  /** Whether it was set by the last race. */
  isNew: boolean
}

/** The best time lives in local storage, so it never leaves the player's browser. */
export function readBestTime(storageKey: string): BestTime | undefined {
  try {
    const seconds = Number(window.localStorage.getItem(storageKey))
    return seconds > 0 ? { seconds, isNew: false } : undefined
  } catch {
    return undefined
  }
}

/**
 * Keeps the time of a finished race if it is the best one.
 * @returns The best time so far.
 */
export function saveBestTime(storageKey: string, seconds: number): BestTime {
  const previous = readBestTime(storageKey)
  if (previous && previous.seconds <= seconds) return previous
  try {
    window.localStorage.setItem(storageKey, String(seconds))
  } catch {
    // Without storage the time only counts for this visit.
  }
  return { seconds, isNew: true }
}

/** For example 3:07,4. */
export function formatTime(seconds: number) {
  const tenths = Math.floor(seconds * 10)
  const rest = String(Math.floor(tenths / 10) % 60).padStart(2, '0')
  return `${Math.floor(tenths / 600)}:${rest},${tenths % 10}`
}
