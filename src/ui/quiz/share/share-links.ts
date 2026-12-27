import { resultPath, type QuizResult } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

const SITE_URL = 'https://blaasveld.net'

/** The size that WhatsApp and Facebook show as a large preview. */
export const SCORE_IMAGE_SIZE = { width: 1200, height: 630 }

/**
 * The address of the picture of a score.
 * @param result - The result.
 */
export function scoreImagePath(result: QuizResult) {
  return `${resultPath(result)}/afbeelding.png`
}

/**
 * The score in one sentence, followed by the call to play.
 * @param result - The result.
 */
export function shareText(result: QuizResult) {
  return fill(COPY.quiz.share.text, { correct: result.correct, total: result.total, quiz: COPY.quiz.share.titles[result.quiz] })
}

/**
 * Opens WhatsApp with a message about the score. The link in it previews as the picture.
 * @param result - The result.
 */
export function whatsAppUrl(result: QuizResult) {
  return `https://wa.me/?text=${encodeURIComponent(`${shareText(result)} ${SITE_URL}${resultPath(result)}`)}`
}

/**
 * Opens a Facebook post with the result page, which previews as the picture. Facebook accepts no text of ours.
 * @param result - The result.
 */
export function facebookUrl(result: QuizResult) {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${SITE_URL}${resultPath(result)}`)}`
}
