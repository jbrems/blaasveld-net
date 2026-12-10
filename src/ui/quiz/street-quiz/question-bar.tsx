import type { Street } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

interface QuestionBarProps {
  street: Street
  index: number
  total: number
  score: number
  streak: number
  onQuit: () => void
}

/**
 * The street to find, with the score, the streak and the progress through the round.
 */
export function QuestionBar({ street, index, total, score, streak, onQuit }: QuestionBarProps) {
  return (
    <div className="border-b border-ink/15">
      <div className="flex items-start justify-between gap-3 px-4 pt-3 pb-2 sm:px-5 sm:pt-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-[0.2em] text-ink-soft uppercase">{COPY.quiz.streets.find}</p>
          <h2 key={street.id} className="animate-quiz-enter font-serif text-xl leading-tight font-semibold text-brick sm:text-3xl" aria-live="polite">
            {street.name}
          </h2>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-semibold tracking-[0.2em] text-ink-soft uppercase">{COPY.quiz.streets.score}</p>
          <p key={score} className="animate-quiz-bump font-serif text-2xl font-semibold tabular-nums sm:text-3xl">{score}</p>
          {streak > 1 && (
            <p key={streak} className="animate-quiz-bump text-xs font-semibold text-gold">
              {'★ '}
              {fill(COPY.quiz.streets.streak, { count: streak })}
            </p>
          )}
        </div>
        <button type="button" onClick={onQuit} aria-label={COPY.quiz.streets.quit} className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-2xl leading-none text-ink-soft hover:bg-ink/10 sm:hidden">
          ×
        </button>
      </div>
      <div className="flex items-center gap-3 px-4 pb-3 sm:px-5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-moss transition-[width] duration-500" style={{ width: `${(index / total) * 100}%` }} />
        </div>
        <p className="text-xs text-ink-soft tabular-nums">{fill(COPY.quiz.streets.progress, { current: index + 1, total })}</p>
      </div>
    </div>
  )
}
