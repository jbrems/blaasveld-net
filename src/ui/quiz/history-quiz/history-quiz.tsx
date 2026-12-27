'use client'

import { useState } from 'react'
import { drawHistoryRound, type AskedHistoryQuestion, type HistoryQuestion } from '@/domains/quiz/domain'
import { COPY } from '@/ui/copy'
import { fill } from '@/ui/format'
import { saveRecord } from '../record'
import { QuestionPanel } from './question-panel'
import { ResultsPanel } from './results-panel'

interface HistoryQuizProps {
  questions: readonly HistoryQuestion[]
  storySlugs: Readonly<Record<string, string>>
}

/**
 * The history quiz: every multiple choice question in random order, each explained once it is answered.
 */
export function HistoryQuiz({ questions, storySlugs }: HistoryQuizProps) {
  const [round, setRound] = useState<readonly AskedHistoryQuestion[]>([])
  const [index, setIndex] = useState(0)
  // The chosen option per question, in the order of the round.
  const [choices, setChoices] = useState<readonly string[]>([])
  const [record, setRecord] = useState<{ best: number, isNew: boolean }>()

  const question = round[index]
  const score = round.filter((asked, position) => choices[position] === asked.answer).length

  const start = () => {
    setRound(drawHistoryRound(questions))
    setIndex(0)
    setChoices([])
    setRecord(undefined)
  }

  const next = () => {
    if (index === round.length - 1) {
      setRecord(saveRecord('geschiedenis:record', score))
    }
    setIndex(index + 1)
  }

  return (
    <section className="container-page">
      <div className="mx-auto parchment-sheet max-w-3xl overflow-hidden rounded-sm">
        {round.length === 0 && <IntroPanel questionCount={questions.length} onStart={start} />}
        {question && (
          <QuestionPanel
            key={question.id}
            question={question}
            storySlug={question.storyId && storySlugs[question.storyId]}
            index={index}
            total={round.length}
            score={score}
            chosen={choices[index]}
            onChoose={option => setChoices([...choices, option])}
            onNext={next}
          />
        )}
        {round.length > 0 && !question && (
          <ResultsPanel round={round} choices={choices} score={score} record={record} onAgain={start} />
        )}
      </div>
    </section>
  )
}

function IntroPanel({ questionCount, onStart }: { questionCount: number, onStart: () => void }) {
  return (
    <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-8">
      <div>
        <h2 className="text-2xl font-semibold">{fill(COPY.quiz.history.introTitle, { count: questionCount })}</h2>
        <p className="mt-2 max-w-xl text-ink-soft">{COPY.quiz.history.intro}</p>
      </div>
      <button type="button" onClick={onStart} className="shrink-0 rounded-full bg-brick px-8 py-3 text-lg font-semibold text-parchment shadow hover:bg-ink">
        {COPY.quiz.history.start}
      </button>
    </div>
  )
}
