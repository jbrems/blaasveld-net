'use client'

import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react'
import { drawQuestions, type Street, type StreetMap } from '@/domains/quiz/domain'
import { ActionBar } from './action-bar'
import { Celebration } from './celebration'
import { IntroPanel } from './intro-panel'
import type { StreetHighlight } from './map-style'
import { QuestionBar } from './question-bar'
import { QuizMap } from './quiz-map'
import type { ViewRequest } from './quiz-canvas'
import { currentStreet, INITIAL_STATE, lastAnswer, quizReducer, type QuizState } from './quiz-state'
import { saveRecord } from './record'
import { ResultsPanel } from './results-panel'

/** After a correct answer the next street follows by itself; after a mistake the player moves on when ready. */
const AUTO_ADVANCE_MS = 1400

const highlightsFor = (state: QuizState, reviewedId?: string) => {
  const highlights = new Map<string, StreetHighlight>()
  const answer = lastAnswer(state)
  if (state.phase === 'asking' && state.selected) {
    highlights.set(state.selected.id, 'selected')
  }
  if (answer?.chosen && !answer.correct) {
    highlights.set(answer.chosen.id, 'wrong')
  }
  if (answer) {
    highlights.set(answer.street.id, 'correct')
  }
  if (state.phase === 'finished' && reviewedId) {
    highlights.set(reviewedId, 'correct')
  }
  return highlights
}

/**
 * The street quiz: find each street on a map without names, one confirmed answer at a time.
 */
export function StreetQuiz({ streetMap }: { streetMap: StreetMap }) {
  const [state, dispatch] = useReducer(quizReducer, INITIAL_STATE)
  const [view, setView] = useState<ViewRequest>()
  const [record, setRecord] = useState<{ best: number, isNew: boolean }>()
  const [reviewedId, setReviewedId] = useState<string>()
  const sectionRef = useRef<HTMLElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)

  const street = currentStreet(state)
  const answer = lastAnswer(state)
  const isLastQuestion = state.index === state.questions.length - 1

  const start = () => {
    dispatch({ type: 'start', questions: drawQuestions(streetMap.streets) })
    setRecord(undefined)
    setReviewedId(undefined)
    setView({ streetIds: [] })
    // Wait for the question to render, so the whole quiz fits under the header once scrolled.
    requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }))
  }

  const showVerdict = (chosen?: Street) => {
    if (!street || chosen?.id === street.id) {
      return
    }
    setView({ streetIds: chosen ? [street.id, chosen.id] : [street.id] })
  }

  const confirm = () => {
    showVerdict(state.selected)
    dispatch({ type: 'confirm' })
  }

  const skip = () => {
    showVerdict()
    dispatch({ type: 'skip' })
  }

  const next = () => {
    if (state.phase !== 'answered') {
      return
    }
    if (isLastQuestion) {
      setRecord(saveRecord(state.score))
    }
    if (!answer?.correct) {
      setView({ streetIds: [] })
    }
    dispatch({ type: 'next' })
  }

  const autoAdvance = useEffectEvent(next)

  useEffect(() => {
    if (!answer?.correct) {
      return
    }
    const timer = window.setTimeout(autoAdvance, AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [answer])

  const review = (reviewed: Street) => {
    setReviewedId(reviewed.id)
    setView({ streetIds: [reviewed.id] })
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <section ref={sectionRef} className="container-page scroll-mb-3">
      <div className="parchment-sheet overflow-hidden rounded-sm">
        {state.phase === 'intro' && (
          <IntroPanel streetCount={streetMap.streets.length} onStart={start} />
        )}
        {street && (
          <QuestionBar street={street} index={state.index} total={state.questions.length} score={state.score} streak={state.streak} />
        )}
        {state.phase === 'finished' && (
          <ResultsPanel
            answers={state.answers}
            score={state.score}
            bestStreak={state.bestStreak}
            record={record}
            reviewedId={reviewedId}
            onReview={review}
            onAgain={start}
          />
        )}
        <div ref={mapRef} className="relative isolate h-[calc(100dvh-19rem)] max-h-[46rem] sm:h-[calc(100dvh-17rem)] min-h-72 border-y border-ink/15">
          <QuizMap
            streetMap={streetMap}
            highlights={highlightsFor(state, reviewedId)}
            view={view}
            onPick={selected => dispatch({ type: 'select', street: selected })}
          />
          {answer?.correct && <Celebration key={state.answers.length} points={answer.points} />}
        </div>
        {street && (
          <ActionBar
            hasSelection={state.selected !== undefined}
            answer={answer}
            isLastQuestion={isLastQuestion}
            answerCount={state.answers.length}
            onConfirm={confirm}
            onSkip={skip}
            onNext={next}
          />
        )}
      </div>
    </section>
  )
}
