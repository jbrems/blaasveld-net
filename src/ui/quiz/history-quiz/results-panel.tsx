import { useEffect, useRef } from 'react'
import { rateResult, type AskedHistoryQuestion } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { SharePanel } from '../share/share-panel'

interface ResultsPanelProps {
  round: readonly AskedHistoryQuestion[]
  choices: readonly string[]
  score: number
  record?: { best: number, isNew: boolean }
  onAgain: () => void
}

/**
 * The end of a round: the score, the record and the right answers to the missed questions.
 */
export function ResultsPanel({ round, choices, score, record, onAgain }: ResultsPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const missed = round.filter((question, index) => choices[index] !== question.answer)

  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div className="p-5 sm:p-8">
      <h2 ref={headingRef} tabIndex={-1} className="text-3xl font-semibold outline-none">
        {fill(COPY.quiz.history.result, { score, total: round.length })}
      </h2>
      <p className="mt-2">{COPY.quiz.history.comments[rateResult(score, round.length)]}</p>
      {record && (
        <p className="mt-1 text-sm font-semibold text-gold">
          {record.isNew ? `★ ${COPY.quiz.history.newRecord}` : fill(COPY.quiz.history.record, { best: record.best, total: round.length })}
        </p>
      )}
      <div className="mt-6">
        <SharePanel result={{ quiz: 'geschiedenis', correct: score, total: round.length }} />
      </div>
      {missed.length > 0 && (
        <>
          <h3 className="mt-6 text-lg font-semibold">{COPY.quiz.history.missed}</h3>
          <dl className="mt-3 space-y-3">
            {missed.map(question => (
              <div key={question.id}>
                <dt className="text-ink-soft">{question.question}</dt>
                <dd className="font-semibold text-moss">{question.answer}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <button type="button" onClick={onAgain} className="mt-7 rounded-full bg-brick px-6 py-2.5 font-semibold text-parchment shadow hover:bg-ink">
        {COPY.quiz.history.again}
      </button>
    </div>
  )
}
