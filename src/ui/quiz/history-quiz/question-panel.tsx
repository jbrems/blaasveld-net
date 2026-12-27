import type { Route } from 'next'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import type { AskedHistoryQuestion } from '@/domains/quiz/domain'
import { SourceLinks } from '@/ui/common/source-links'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'

interface QuestionPanelProps {
  question: AskedHistoryQuestion
  storySlug?: string
  index: number
  total: number
  score: number
  chosen?: string
  onChoose: (option: string) => void
  onNext: () => void
}

/**
 * One question with its four options, and the explanation after the answer.
 */
export function QuestionPanel({ question, storySlug, index, total, score, chosen, onChoose, onNext }: QuestionPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const answered = chosen !== undefined

  // The button that led here is gone: move focus to the question, so keyboard and screen reader users continue from there.
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <div className="p-5 sm:p-8">
      <Progress index={index} total={total} score={score} />
      <h2 ref={headingRef} tabIndex={-1} className="mt-6 animate-quiz-enter text-2xl font-semibold outline-none sm:text-3xl">
        {question.question}
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {question.options.map(option => (
          <li key={option}>
            <OptionButton
              option={option}
              verdict={verdictFor(option, question.answer, chosen)}
              disabled={answered}
              onChoose={() => onChoose(option)}
            />
          </li>
        ))}
      </ul>
      {answered && (
        <Explanation
          question={question}
          storySlug={storySlug}
          correct={chosen === question.answer}
          isLastQuestion={index === total - 1}
          onNext={onNext}
        />
      )}
    </div>
  )
}

function Progress({ index, total, score }: { index: number, total: number, score: number }) {
  return (
    <div>
      <div className="flex justify-between gap-4 text-sm text-ink-soft tabular-nums">
        <p>{fill(COPY.quiz.history.progress, { current: index + 1, total })}</p>
        <p>{fill(COPY.quiz.history.score, { score })}</p>
      </div>
      <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-moss" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
    </div>
  )
}

type Verdict = 'open' | 'correct' | 'wrong' | 'other'

const OPTION_STYLES: Record<Verdict, string> = {
  open: 'border-ink/30 hover:border-ink hover:bg-ink/5',
  correct: 'border-moss bg-moss text-parchment',
  wrong: 'border-brick bg-brick text-parchment',
  other: 'border-ink/15 text-ink-soft',
}

const OPTION_MARKS: Partial<Record<Verdict, { symbol: string, label: string }>> = {
  correct: { symbol: '✓', label: COPY.quiz.history.correctOption },
  wrong: { symbol: '✗', label: COPY.quiz.history.wrongOption },
}

interface OptionButtonProps {
  option: string
  verdict: Verdict
  disabled: boolean
  onChoose: () => void
}

function OptionButton({ option, verdict, disabled, onChoose }: OptionButtonProps) {
  const mark = OPTION_MARKS[verdict]
  return (
    <button
      type="button"
      onClick={onChoose}
      disabled={disabled}
      className={`flex size-full min-h-14 items-center justify-between gap-3 rounded-sm border px-4 py-3 text-left font-medium transition-colors ${OPTION_STYLES[verdict]}`}
    >
      {option}
      {mark && <span role="img" aria-label={mark.label}>{mark.symbol}</span>}
    </button>
  )
}

interface ExplanationProps {
  question: AskedHistoryQuestion
  storySlug?: string
  correct: boolean
  isLastQuestion: boolean
  onNext: () => void
}

function Explanation({ question, storySlug, correct, isLastQuestion, onNext }: ExplanationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  // Focusing scrolls the button to the middle of a phone screen and hides the options: scroll only as far as needed.
  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true })
    containerRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])

  return (
    <div ref={containerRef} className="scroll-mb-4 mt-6 animate-quiz-enter border-t border-ink/15 pt-5">
      <div role="status">
        <p className={`font-serif text-xl font-semibold ${correct ? 'text-moss' : 'text-brick'}`}>
          {correct ? COPY.quiz.history.correct : fill(COPY.quiz.history.wrong, { answer: question.answer })}
        </p>
        <p className="mt-2">{question.explanation}</p>
      </div>
      <SourceLinks sources={question.sources} className="mt-2" />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        {/* In a new tab, so the round is not lost. */}
        {storySlug && (
          <Link href={`/verhalen/${storySlug}` as Route} target="_blank" className="font-semibold text-brick hover:underline">
            {COPY.quiz.history.readStory}
            {' ↗'}
          </Link>
        )}
        <button ref={nextRef} type="button" onClick={onNext} className="ml-auto rounded-full bg-ink px-6 py-2.5 font-semibold text-parchment shadow hover:bg-brick">
          {isLastQuestion ? COPY.quiz.history.seeResults : COPY.quiz.history.next}
          {' →'}
        </button>
      </div>
    </div>
  )
}

function verdictFor(option: string, answer: string, chosen?: string): Verdict {
  if (chosen === undefined) {
    return 'open'
  }
  if (option === answer) {
    return 'correct'
  }
  return option === chosen ? 'wrong' : 'other'
}
