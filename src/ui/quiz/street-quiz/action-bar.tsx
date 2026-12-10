import { COPY } from '@/ui/copy'
import type { Answer } from './quiz-state'

interface ActionBarProps {
  hasSelection: boolean
  answer?: Answer
  isLastQuestion: boolean
  answerCount: number
  onConfirm: () => void
  onSkip: () => void
  onNext: () => void
}

/** After a correct answer a word of praise; after a mistake the green street on the map says enough, so only screen readers hear it. */
const feedback = (answer: Answer, answerCount: number) => {
  const praise = COPY.quiz.streets.praise
  return answer.correct ? praise[answerCount % praise.length] : COPY.quiz.streets.wrong
}

const PRIMARY = 'rounded-full px-6 py-2.5 font-semibold shadow transition disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none'

/**
 * Below the map, apart from it: confirm the chosen street, or move on after the verdict.
 */
export function ActionBar({ hasSelection, answer, isLastQuestion, answerCount, onConfirm, onSkip, onNext }: ActionBarProps) {
  if (answer) {
    return (
      <div key={answerCount} className={`flex flex-wrap items-center justify-end gap-3 border-t px-4 py-3 sm:px-5 ${answer.correct ? 'border-moss/40 bg-moss-light' : 'animate-quiz-shake border-brick/30 bg-brick/10'}`}>
        <p className={answer.correct ? 'min-w-0 flex-1 font-medium text-moss' : 'sr-only'} role="status">
          {feedback(answer, answerCount)}
        </p>
        <button type="button" onClick={onNext} autoFocus className={`${PRIMARY} bg-ink text-parchment hover:bg-brick`}>
          {isLastQuestion ? COPY.quiz.streets.seeResults : COPY.quiz.streets.next}
          {' →'}
        </button>
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 px-4 py-3 sm:px-5">
      <p className="min-w-0 flex-1 text-sm text-ink-soft max-sm:sr-only" aria-live="polite">
        {hasSelection ? COPY.quiz.streets.selected : COPY.quiz.streets.hint}
      </p>
      <div className="flex flex-1 justify-end gap-2 sm:flex-none">
        <button type="button" onClick={onSkip} className="rounded-full px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-ink/10">
          {COPY.quiz.streets.skip}
        </button>
        <button type="button" onClick={onConfirm} disabled={!hasSelection} className={`${PRIMARY} bg-brick text-parchment enabled:hover:bg-ink`}>
          {COPY.quiz.streets.confirm}
        </button>
      </div>
    </div>
  )
}
