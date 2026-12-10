import { pointsForCorrectAnswer, type Street } from '@/domains/quiz/domain'

/**
 * How one question was answered. Skipping a question counts as a wrong answer without a chosen street.
 */
export interface Answer {
  readonly street: Street
  readonly chosen?: Street
  readonly correct: boolean
  readonly points: number
}

export type QuizPhase = 'intro' | 'asking' | 'answered' | 'finished'

export interface QuizState {
  readonly phase: QuizPhase
  readonly questions: readonly Street[]
  readonly index: number
  readonly score: number
  readonly streak: number
  readonly bestStreak: number
  readonly answers: readonly Answer[]
  readonly selected?: Street
}

export type QuizAction =
  | { type: 'start', questions: readonly Street[] }
  | { type: 'select', street?: Street }
  | { type: 'confirm' }
  | { type: 'skip' }
  | { type: 'next' }
  | { type: 'quit' }

export const INITIAL_STATE: QuizState = {
  phase: 'intro',
  questions: [],
  index: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  answers: [],
}

const answer = (state: QuizState, chosen?: Street): QuizState => {
  const street = state.questions[state.index]
  if (state.phase !== 'asking' || !street) {
    return state
  }
  const correct = chosen?.id === street.id
  const points = correct ? pointsForCorrectAnswer(state.streak) : 0
  const streak = correct ? state.streak + 1 : 0
  return {
    ...state,
    phase: 'answered',
    score: state.score + points,
    streak,
    bestStreak: Math.max(state.bestStreak, streak),
    answers: [...state.answers, { street, chosen, correct, points }],
    selected: undefined,
  }
}

/**
 * The course of one round of the street quiz.
 */
export const quizReducer = (state: QuizState, action: QuizAction): QuizState => {
  switch (action.type) {
  case 'start':
    return { ...INITIAL_STATE, phase: 'asking', questions: action.questions }
  case 'select':
    return state.phase === 'asking' ? { ...state, selected: action.street } : state
  case 'confirm':
    return state.selected ? answer(state, state.selected) : state
  case 'skip':
    return answer(state)
  case 'quit':
    return INITIAL_STATE
  case 'next':
    if (state.phase !== 'answered') {
      return state
    }
    return state.index + 1 < state.questions.length
      ? { ...state, phase: 'asking', index: state.index + 1 }
      : { ...state, phase: 'finished' }
  }
}

/**
 * The street the player is looking for, if a question is open.
 */
export const currentStreet = (state: QuizState) =>
  state.phase === 'asking' || state.phase === 'answered' ? state.questions[state.index] : undefined

/**
 * The answer to the current question, once given.
 */
export const lastAnswer = (state: QuizState) => state.phase === 'answered' ? state.answers.at(-1) : undefined
