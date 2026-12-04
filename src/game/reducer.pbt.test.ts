// Property-based tests for the reducer (task 4.2, deadline scope:
// invariants 1, 3 and 6 only). The other invariants get their own
// tasks if time allows.

import { describe, it } from 'vitest'
import fc from 'fast-check'
import { gameReducer, initialState } from './reducer'
import type { GameState, Night, Question } from './types'

/** Ten choice questions per night, so long sequences never run dry. */
function makeQuestions(night: Night, count: number): Question[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `n${night}-q${i}`,
    night,
    topic: 't',
    type: 'choice' as const,
    prompt: `p${i}`,
    options: ['1', '2', '3', '4'],
    answerIndex: i % 4,
    explanation: 'e',
  }))
}

const questions: Question[] = [...makeQuestions(1, 10), ...makeQuestions(2, 10)]

type Cmd = 'START' | 'CORRECT' | 'WRONG' | 'TIMEOUT' | 'CONTINUE' | 'RESET'

/** Uniform command mix: every action, both ANSWER variants included. */
const anyCmdArb = fc.constantFrom<Cmd>('START', 'CORRECT', 'WRONG', 'TIMEOUT', 'CONTINUE', 'RESET')

/** Integer bucket -> command, giving the weights described below. */
function weightToCmd(i: number): Cmd {
  if (i < 1) return 'START'
  if (i < 7) return 'CORRECT'
  if (i < 8) return 'WRONG'
  if (i < 9) return 'TIMEOUT'
  if (i < 19) return 'CONTINUE'
  return 'RESET'
}

/**
 * Correct-leaning mix (see weightToCmd), so random walks actually reach
 * `survived` (10 questions need ~20 well-placed actions with fear under 4).
 */
const playCmdArb = fc.integer({ min: 0, max: 19 }).map(weightToCmd)

const nightArb = fc.constantFrom<Night>(1, 2)

function step(state: GameState, cmd: Cmd, night: Night): GameState {
  switch (cmd) {
    case 'START':
      return gameReducer(state, { type: 'START_NIGHT', night, questions, haunted: [], rng: () => 0 })
    case 'CORRECT':
      return gameReducer(state, { type: 'ANSWER', correct: true })
    case 'WRONG':
      return gameReducer(state, { type: 'ANSWER', correct: false, timedOut: false })
    case 'TIMEOUT':
      return gameReducer(state, { type: 'ANSWER', correct: false, timedOut: true })
    case 'CONTINUE':
      return gameReducer(state, { type: 'CONTINUE' })
    case 'RESET':
      return gameReducer(state, { type: 'RESET' })
  }
}

/** Fold the commands into the reducer, collecting every state seen. */
function run(cmds: Cmd[], night: Night): GameState[] {
  let state = initialState
  const states: GameState[] = [state]
  for (const cmd of cmds) {
    state = step(state, cmd, night)
    states.push(state)
  }
  return states
}

describe('reducer properties', () => {
  it('fear is always an integer between 0 and 4', () => {
    // **Validates: Requirements 3.1, 3.2**
    fc.assert(
      fc.property(nightArb, fc.array(anyCmdArb, { minLength: 5, maxLength: 60 }), (night, cmds) => {
        for (const state of run(cmds, night)) {
          if (!Number.isInteger(state.fear)) return false
          if (state.fear < 0 || state.fear > 4) return false
        }
        return true
      }),
      { numRuns: 200 },
    )
  })

  it('a wrong answer while a cross is held leaves fear unchanged and clears the cross', () => {
    // **Validates: Requirements 3.3**
    // Setup: 0-2 wrong answers to vary the starting fear, then three
    // correct answers to earn the cross, then one wrong answer.
    const wrongsArb = fc.integer({ min: 0, max: 2 })
    const timedOutArb = fc.boolean()
    fc.assert(
      fc.property(nightArb, wrongsArb, timedOutArb, (night, wrongs, timedOut) => {
        let state = step(initialState, 'START', night)
        for (let i = 0; i < wrongs; i++) {
          state = step(state, 'WRONG', night)
          state = step(state, 'CONTINUE', night)
        }
        for (let i = 0; i < 3; i++) {
          state = step(state, 'CORRECT', night)
          state = step(state, 'CONTINUE', night)
        }
        if (!state.crossHeld) return false // setup failed to earn the cross
        const fearBefore = state.fear
        state = gameReducer(state, { type: 'ANSWER', correct: false, timedOut })
        return state.fear === fearBefore && state.crossHeld === false
      }),
      { numRuns: 200 },
    )
  })

  it('survived implies every question was answered and fear is below 4', () => {
    // **Validates: Requirements 3.5**
    fc.assert(
      fc.property(nightArb, fc.array(playCmdArb, { minLength: 20, maxLength: 80 }), (night, cmds) => {
        for (const state of run(cmds, night)) {
          if (state.status === 'survived') {
            if (state.fear >= 4) return false
            if (state.answered !== state.queue.length) return false
            if (state.index !== state.queue.length) return false
          }
        }
        return true
      }),
      { numRuns: 300 },
    )
  })
})
