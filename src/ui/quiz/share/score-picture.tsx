import Image from 'next/image'
import type { QuizResult } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { SCORE_IMAGE_SIZE, scoreImagePath } from './share-links'

/**
 * The picture of a score on the page.
 */
export function ScorePicture({ result }: { result: QuizResult }) {
  return (
    <Image
      // Unoptimized, so that saving or copying it by hand gives the full PNG.
      unoptimized
      src={scoreImagePath(result)}
      {...SCORE_IMAGE_SIZE}
      loading="eager"
      alt={fill(COPY.quiz.share.imageAlt, { correct: result.correct, total: result.total, quiz: COPY.quiz.share.titles[result.quiz] })}
      className="h-auto w-full rounded-sm bg-ink/10 shadow-lg"
    />
  )
}
