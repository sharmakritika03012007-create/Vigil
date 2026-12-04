// Basic example tests for the reducer. Property tests (4.2) and the
// scripted-night scenarios (4.3) extend this file.

import { describe, it, expect } from 'vitest'
import { gameReducer, initialState } from './reducer'
import type { GameState, Question } from './types'

const questions: Question[] = [
  { id: 'a1', night: 1, topic: 't', type: 'choice', prompt: 'p1', options: ['1', '2', '3', '4'], answerIndex: 0, explanation: 'e' },
  { id: 'a2', night: 1, topic: 't', type: 'choice', prompt: 'p2', options: ['1', '2', '3', '4'], answerIndex: 1, explanation: 'e' },
  { id: 'a3', night: 1, topic: 't', type: 'choice', prompt: 'p3', options: ['1', '2', '3', '4'], answerIndex: 2, explanation: 'e' },
  { id: 'a4', night: 1, topic: 't', type: 'choice', prompt: 'p4', options: ['1', '2', '3', '4'], answerIndex: 3, explanation: 'e' },
  { id: 'a5', night: 1, topic: 't', type: 'choice', prompt: 'p5', options: ['1', '2', '3', '4'], answerIndex: 3, explanation: 'e' },
  { id: 'b1', night: 2, topic: 't', type: 'choice', prompt: 'p6', options: ['1', '2', '3', '4'], answerIndex: 3, explanation: 'e' },
]

function startNight(state: GameState): GameState {
  return gameReducer(state, { type: 'START_NIGHT', night: 1, questions, haunted: [], rng: Math.random })
}

describe('initialState', () => {
  it('sits on the menu with an empty queue', () => {
    expect(initialState.status).toBe('menu')
    expect(initialState.fear).toBe(0)
    expect(initialState.queue).toEqual([])
    expect(initialState.missed).toEqual([])
  })
})

describe('START_NIGHT', () => {
  it('builds the core queue and resets counters', () => {
    const s = startNight(initialState)
    expect(s.status).toBe('question')
    expect(s.fear).toBe(1)
    expect(s.crossHeld).toBe(false)
    expect(s.streak).toBe(0)
    expect(s.queue).toEqual(['a1', 'a2', 'a3', 'a4', 'a5'])
    expect(s.night).toBe(1)
  })

  it('returns state unchanged for a night with no questions', () => {
    const s = gameReducer(initialState, { type: 'START_NIGHT', night: 2, questions: [], haunted: [], rng: Math.random })
    expect(s).toBe(initialState)
  })
})

describe('ANSWER', () => {
  it('lowers fear and grows the streak on a correct answer', () => {
    let s = startNight(initialState)
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    s = gameReducer(s, { type: 'CONTINUE' })
    s = gameReducer(s, { type: 'ANSWER', correct: true })
    expect(s.fear).toBe(1)
    expect(s.streak).toBe(1)
    expect(s.correctCount).toBe(1)
    expect(s.status).toBe('feedback')
    expect(s.last?.result).toBe('correct')
  })

  it('grants a cross on the third consecutive correct answer', () => {
    let s = startNight(initialState)
    for (let i = 0; i < 3; i++) {
      s = gameReducer(s, { type: 'ANSWER', correct: true })
      if (i < 2) s = gameReducer(s, { type: 'CONTINUE' })
    }
    expect(s.crossHeld).toBe(true)
  })

  it('consumes the cross and keeps fear on a wrong answer', () => {
    let s = startNight(initialState)
    for (let i = 0; i < 3; i++) {
      s = gameReducer(s, { type: 'ANSWER', correct: true })
      if (i < 2) s = gameReducer(s, { type: 'CONTINUE' })
    }
    s = gameReducer(s, { type: 'CONTINUE' })
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    expect(s.crossHeld).toBe(false)
    expect(s.fear).toBe(0) // absorbed, not raised
    expect(s.last?.result).toBe('cross')
  })

  it('records a wrong answer in missed and raises fear', () => {
    let s = startNight(initialState)
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    expect(s.fear).toBe(2)
    expect(s.missed).toEqual(['a1'])
    expect(s.last?.result).toBe('wrong')
  })

  it('is ignored outside the question status', () => {
    let s = startNight(initialState)
    s = gameReducer(s, { type: 'ANSWER', correct: true })
    const inFeedback = s
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    expect(s).toBe(inFeedback)
  })
})

describe('CONTINUE and end states', () => {
  it('advances to the next question only from feedback', () => {
    let s = startNight(initialState)
    expect(gameReducer(s, { type: 'CONTINUE' })).toBe(s) // wrong status
    s = gameReducer(s, { type: 'ANSWER', correct: true })
    s = gameReducer(s, { type: 'CONTINUE' })
    expect(s.status).toBe('question')
    expect(s.index).toBe(1)
  })

  it('reaches survived after the last question with fear below 4', () => {
    let s = startNight(initialState)
    for (let i = 0; i < 5; i++) {
      s = gameReducer(s, { type: 'ANSWER', correct: true })
      s = gameReducer(s, { type: 'CONTINUE' })
    }
    expect(s.status).toBe('survived')
    expect(s.answered).toBe(s.queue.length)
    expect(s.fear).toBeLessThan(4)
  })

  it('goes straight to possessed at fear 4, skipping feedback', () => {
    let s = startNight(initialState)
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    s = gameReducer(s, { type: 'CONTINUE' })
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    s = gameReducer(s, { type: 'CONTINUE' })
    s = gameReducer(s, { type: 'ANSWER', correct: false })
    expect(s.fear).toBe(4)
    expect(s.status).toBe('possessed')
    // Continue after possession changes nothing.
    expect(gameReducer(s, { type: 'CONTINUE' })).toBe(s)
  })

  it('RESET returns to the menu state', () => {
    let s = startNight(initialState)
    s = gameReducer(s, { type: 'ANSWER', correct: true })
    s = gameReducer(s, { type: 'RESET' })
    expect(s).toBe(initialState)
  })
})
