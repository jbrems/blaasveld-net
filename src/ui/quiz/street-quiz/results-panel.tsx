import type { Street, StreetQuizArea } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { SharePanel } from '../share/share-panel'
import type { Answer } from './quiz-state'

interface ResultsPanelProps {
  area: StreetQuizArea
  answers: readonly Answer[]
  score: number
  bestStreak: number
  record?: { best: number, isNew: boolean }
  reviewedId?: string
  onReview: (street: Street) => void
  onAgain: () => void
  onOtherArea: () => void
}

/**
 * The end of a round: the score, the record and the streets that are worth another look.
 */
export function ResultsPanel({ area, answers, score, bestStreak, record, reviewedId, onReview, onAgain, onOtherArea }: ResultsPanelProps) {
  const missed = answers.filter(answer => !answer.correct).map(answer => answer.street)
  const correct = answers.length - missed.length
  return (
    <div className="space-y-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl">{COPY.quiz.streets.finished}</h2>
          <p className="mt-1">{fill(COPY.quiz.streets.summary, { correct, total: answers.length })}</p>
          <p className="text-sm text-ink-soft">{fill(COPY.quiz.streets.bestStreak, { count: bestStreak })}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold tracking-[0.2em] text-ink-soft uppercase">{COPY.quiz.streets.score}</p>
          <p className="animate-quiz-bump font-serif text-4xl font-semibold tabular-nums">{score}</p>
          {record && (
            <p className={`text-sm font-semibold ${record.isNew ? 'animate-quiz-bump text-gold' : 'text-ink-soft'}`}>
              {record.isNew ? `★ ${COPY.quiz.streets.newRecord}` : fill(COPY.quiz.streets.record, { score: record.best })}
            </p>
          )}
        </div>
      </div>
      {missed.length === 0
        ? <p className="font-medium text-moss">{COPY.quiz.streets.perfect}</p>
        : (
          <div>
            <p className="text-sm text-ink-soft">{COPY.quiz.streets.missed}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {missed.map(street => (
                <li key={street.id}>
                  <button
                    type="button"
                    onClick={() => onReview(street)}
                    aria-pressed={street.id === reviewedId}
                    className="rounded-full border border-ink/25 px-3 py-1 text-sm hover:border-ink aria-pressed:border-moss aria-pressed:bg-moss aria-pressed:text-parchment"
                  >
                    {street.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      <SharePanel result={{ quiz: `straten-${area}`, correct, total: answers.length }} />
      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" onClick={onAgain} className="rounded-full bg-brick px-6 py-2.5 font-semibold text-parchment shadow hover:bg-ink">
          {COPY.quiz.streets.again}
        </button>
        <button type="button" onClick={onOtherArea} className="rounded-full border border-ink/30 px-5 py-2.5 font-medium hover:bg-ink/10">
          {COPY.quiz.streets.otherArea}
        </button>
      </div>
    </div>
  )
}
