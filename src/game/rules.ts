// Constants and pure answer checking. `src/game` never imports React.

import type { Question } from './types'

export const APP_TITLE = 'Vigil'

// --- Numbers from game-rules.md. If the steering changes, change these only. ---
export const START_FEAR = 1
export const FEAR_MAX = 4
export const CROSS_STREAK = 3
export const QUESTIONS_PER_NIGHT = 6
export const MAX_HAUNTED = 2
export const TIMER_SECONDS = 25
export const DEMO_TIMER_SECONDS = 8
export const HAUNTED_KEY = 'vigil.haunted'

/**
 * Parse a numeric answer string: trim, accept "," or "." as the decimal
 * mark, ignore a leading "+". Returns null when the input is not a
 * finite number (wrong answer, never an error).
 */
export function parseNumber(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/,/g, '.')
    .replace(/^\+/, '')
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return null
  const value = Number(cleaned)
  return Number.isFinite(value) ? value : null
}

/**
 * Check a player's answer against a question. Pure; never throws.
 * - choice: `input` is the selected option index.
 * - numeric: `input` is the raw text typed.
 */
export function checkAnswer(question: Question, input: string | number): boolean {
  if (question.type === 'choice') {
    const selected = typeof input === 'number' ? input : parseNumber(input)
    return (
      typeof selected === 'number' &&
      typeof question.answerIndex === 'number' &&
      selected === question.answerIndex
    )
  }

  // Numeric question.
  if (typeof question.answer !== 'number') return false
  const value = typeof input === 'number' ? input : parseNumber(String(input))
  if (value === null) return false
  return Math.abs(value - question.answer) <= (question.tolerance ?? 0)
}
