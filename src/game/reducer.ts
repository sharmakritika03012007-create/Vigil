// The pure game reducer. `src/game` never imports React or the DOM.

import {
  START_FEAR,
  FEAR_MAX,
  CROSS_STREAK,
} from './rules'
import type { Action, GameState, Question, Result } from './types'

/** The state before any night starts. Fear 0 on the menu screen. */
export const initialState: GameState = {
  status: 'menu',
  night: null,
  queue: [],
  hauntedInQueue: [],
  index: 0,
  answered: 0,
  correctCount: 0,
  fear: 0,
  crossHeld: false,
  streak: 0,
  missed: [],
  cleared: [],
  last: null,
}

/** Core question ids for a night, in file order. */
function coreIds(questions: Question[], night: 1 | 2): string[] {
  return questions.filter((q) => q.night === night).map((q) => q.id)
}

function startNight(state: GameState, action: Extract<Action, { type: 'START_NIGHT' }>): GameState {
  // `rng` is part of the action for API compatibility; haunted insertion
  // is not active this session, so the queue is the core questions only.
  const queue = coreIds(action.questions, action.night)
  if (queue.length === 0) return state

  return {
    ...initialState,
    status: 'question',
    night: action.night,
    queue,
    hauntedInQueue: [],
    index: 0,
    fear: START_FEAR,
  }
}

/** Apply one answer to the counters and fear; returns partial updates. */
function applyAnswer(
  state: GameState,
  correct: boolean,
  timedOut: boolean | undefined,
): Pick<GameState, 'fear' | 'streak' | 'crossHeld' | 'correctCount' | 'missed' | 'cleared' | 'last'> {
  const questionId = state.queue[state.index]

  if (correct) {
    const streak = state.streak + 1
    // A cross is earned on every third correct in a row, one at a time.
    const crossHeld = !state.crossHeld && streak % CROSS_STREAK === 0 ? true : state.crossHeld
    const cleared =
      questionId !== undefined && state.hauntedInQueue.includes(questionId) && !state.cleared.includes(questionId)
        ? [...state.cleared, questionId]
        : state.cleared
    return {
      fear: Math.max(0, state.fear - 1) as GameState['fear'],
      streak,
      crossHeld,
      correctCount: state.correctCount + 1,
      missed: state.missed,
      cleared,
      last: { result: 'correct', questionId },
    }
  }

  // Wrong or timed out. A held cross absorbs it: fear unchanged, cross gone.
  const missed =
    questionId !== undefined && !state.missed.includes(questionId)
      ? [...state.missed, questionId]
      : state.missed
  if (state.crossHeld) {
    const result: Result = 'cross'
    return {
      fear: state.fear,
      streak: 0,
      crossHeld: false,
      correctCount: state.correctCount,
      missed,
      cleared: state.cleared,
      last: { result, questionId },
    }
  }
  const result: Result = timedOut ? 'timeout' : 'wrong'
  return {
    fear: Math.min(FEAR_MAX, state.fear + 1) as GameState['fear'],
    streak: 0,
    crossHeld: false,
    correctCount: state.correctCount,
    missed,
    cleared: state.cleared,
    last: { result, questionId },
  }
}

export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_NIGHT': {
      // Starting from anywhere wipes the night; valid even from the menu.
      return startNight(state, action)
    }

    case 'ANSWER': {
      if (state.status !== 'question') return state
      const update = applyAnswer(state, action.correct, action.timedOut)
      const answered = state.answered + 1

      // Possession is immediate: feedback is skipped when fear hits 4.
      if (update.fear === FEAR_MAX) {
        return { ...state, ...update, answered, status: 'possessed' }
      }
      return { ...state, ...update, answered, status: 'feedback' }
    }

    case 'CONTINUE': {
      if (state.status !== 'feedback') return state
      const nextIndex = state.index + 1
      if (nextIndex < state.queue.length) {
        return { ...state, index: nextIndex, status: 'question' }
      }
      // No questions left and the ghost never reached the player.
      return { ...state, index: nextIndex, status: 'survived' }
    }

    case 'RESET':
      return initialState

    default:
      return state
  }
}
