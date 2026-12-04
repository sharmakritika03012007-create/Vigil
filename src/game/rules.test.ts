import { describe, it, expect } from 'vitest'
import {
  APP_TITLE,
  FEAR_MAX,
  QUESTIONS_PER_NIGHT,
  MAX_HAUNTED,
  TIMER_SECONDS,
  DEMO_TIMER_SECONDS,
  checkAnswer,
  parseNumber,
} from './rules'
import type { Question } from './types'

const choiceQuestion: Question = {
  id: 't1',
  night: 1,
  topic: 'Order of operations',
  type: 'choice',
  prompt: 'Evaluate 6 + 4 × 3 − 2',
  options: ['16', '28', '14', '22'],
  answerIndex: 0,
  explanation: 'Multiply first.',
}

const numericQuestion: Question = {
  id: 't2',
  night: 2,
  topic: 'Linear equations',
  type: 'numeric',
  prompt: 'Solve for x: 3x + 5 = 20',
  answer: 5,
  tolerance: 0,
  explanation: 'Subtract 5, then divide by 3.',
}

// Smoke test for the constants, replacing the scaffold's placeholder.
describe('game constants', () => {
  it('exports the values from game-rules.md', () => {
    expect(APP_TITLE).toBe('Vigil')
    expect(FEAR_MAX).toBe(4)
    expect(QUESTIONS_PER_NIGHT).toBe(6)
    expect(MAX_HAUNTED).toBe(2)
    expect(TIMER_SECONDS).toBe(25)
    expect(DEMO_TIMER_SECONDS).toBe(8)
  })
})

describe('parseNumber', () => {
  it('accepts comma and dot decimal marks, spaces and a leading plus', () => {
    expect(parseNumber('3,5')).toBe(3.5)
    expect(parseNumber('3.5')).toBe(3.5)
    expect(parseNumber('  3.5 ')).toBe(3.5)
    expect(parseNumber('+3.5')).toBe(3.5)
    expect(parseNumber('+5')).toBe(5)
  })

  it('returns null for empty or non-numeric input', () => {
    expect(parseNumber('')).toBeNull()
    expect(parseNumber('   ')).toBeNull()
    expect(parseNumber('abc')).toBeNull()
    expect(parseNumber('2..5')).toBeNull()
    expect(parseNumber('-')).toBeNull()
  })
})

describe('checkAnswer', () => {
  it('checks a choice answer by index', () => {
    expect(checkAnswer(choiceQuestion, 0)).toBe(true)
    expect(checkAnswer(choiceQuestion, 2)).toBe(false)
    expect(checkAnswer(choiceQuestion, 9)).toBe(false)
    expect(checkAnswer(choiceQuestion, '0')).toBe(true)
  })

  it('checks a numeric answer with tolerance 0', () => {
    expect(checkAnswer(numericQuestion, 5)).toBe(true)
    expect(checkAnswer(numericQuestion, '5')).toBe(true)
    expect(checkAnswer(numericQuestion, ' 5 ')).toBe(true)
    expect(checkAnswer(numericQuestion, '5.0')).toBe(true)
    expect(checkAnswer(numericQuestion, '5.1')).toBe(false)
  })

  it('accepts a comma decimal mark (Requirement 2.6)', () => {
    const decimal: Question = { ...numericQuestion, answer: 2.5, tolerance: 0.01 }
    expect(checkAnswer(decimal, '2,5')).toBe(true)
    expect(checkAnswer(decimal, '+2.5')).toBe(true)
    expect(checkAnswer(decimal, '2,501')).toBe(true)
    expect(checkAnswer(decimal, '2,4')).toBe(false)
  })

  it('applies the tolerance when one is given', () => {
    const tolerant: Question = { ...numericQuestion, answer: 7, tolerance: 0.01 }
    expect(checkAnswer(tolerant, '7.005')).toBe(true)
    expect(checkAnswer(tolerant, '7.02')).toBe(false)
  })

  it('treats non-numeric input as wrong, never an error', () => {
    expect(() => checkAnswer(numericQuestion, 'not a number')).not.toThrow()
    expect(checkAnswer(numericQuestion, 'not a number')).toBe(false)
    expect(checkAnswer(numericQuestion, '')).toBe(false)
    expect(checkAnswer(numericQuestion, NaN)).toBe(false)
  })
})
